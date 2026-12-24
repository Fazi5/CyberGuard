import * as dns from 'dns';
import * as http from 'http';
import * as https from 'https';
import { BlockList, isIP, LookupFunction } from 'net';

const TIMEOUT_MS = 8000;
const MAX_REDIRECTS = 5;

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export interface Finding {
    severity: Severity;
    title: string;
}

export interface PageResponse {
    url: URL;
    status: number;
    headers: http.IncomingHttpHeaders;
}

// Addresses that are not on the public Internet. Without this list a user could
// make the server read pages inside its own network (SSRF).
const privateAddresses = new BlockList();
for (const [network, prefix] of [
    ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
    ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24],
    ['192.168.0.0', 16], ['198.18.0.0', 15], ['224.0.0.0', 3],
] as const) {
    privateAddresses.addSubnet(network, prefix, 'ipv4');
}

export function isPublicAddress(address: string): boolean {
    if (isIP(address) === 4) {
        return !privateAddresses.check(address, 'ipv4');
    }
    // Public IPv6 addresses are in 2000::/3. 2002::/16 and 2001::/32 can wrap
    // a private IPv4 address, so they are refused too.
    return isIP(address) === 6 && ipv6Public.check(address, 'ipv6') &&
        !ipv6Wrapped.check(address, 'ipv6');
}
const ipv6Public = new BlockList();
ipv6Public.addSubnet('2000::', 3, 'ipv6');
const ipv6Wrapped = new BlockList();
ipv6Wrapped.addSubnet('2002::', 16, 'ipv6');
ipv6Wrapped.addSubnet('2001::', 32, 'ipv6');

/** Looks up a name and refuses private addresses at the moment of connecting. */
const publicLookup: LookupFunction = (hostname, options, callback) => {
    dns.lookup(hostname, { ...options, all: true }, (error, addresses) => {
        if (error) {
            return callback(error, '', 0);
        }
        if (!addresses.length || !addresses.every((item) => isPublicAddress(item.address))) {
            return callback(new Error('This address is not on the public Internet'), '', 0);
        }
        if (options.all) {
            return callback(null, addresses);
        }
        callback(null, addresses[0].address, addresses[0].family);
    });
};

export function parseTarget(target: string): URL {
    const text = target.trim();
    const url = new URL(text.includes('://') ? text : `https://${text}`);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        throw new Error('Only http and https addresses can be checked');
    }
    return url;
}

function request(url: URL, allowPrivate: boolean): Promise<PageResponse> {
    if (!allowPrivate) {
        const host = url.hostname.replace(/^\[|\]$/g, '');
        if (isIP(host) && !isPublicAddress(host)) {
            return Promise.reject(new Error('This address is not on the public Internet'));
        }
        if (url.port) {
            return Promise.reject(new Error('Only the standard web ports can be checked'));
        }
    }
    const client = url.protocol === 'https:' ? https : http;
    return new Promise((resolve, reject) => {
        const req = client.get(url, {
            agent: false,
            headers: { 'User-Agent': 'CyberGuard/1.0' },
            signal: AbortSignal.timeout(TIMEOUT_MS),
            ...(allowPrivate ? {} : { lookup: publicLookup }),
        }, (res) => {
            resolve({ url, status: res.statusCode ?? 0, headers: res.headers });
            res.destroy(); // The headers are enough.
        });
        req.on('error', reject);
    });
}

async function open(start: URL, allowPrivate: boolean): Promise<PageResponse> {
    let page = await request(start, allowPrivate);
    for (let count = 0; page.status >= 300 && page.status < 400 && page.headers.location; count++) {
        if (count === MAX_REDIRECTS) {
            throw new Error('Too many redirects');
        }
        page = await request(parseTarget(new URL(page.headers.location, page.url).href), allowPrivate);
    }
    return page;
}

export function reviewPage(page: PageResponse): Finding[] {
    const findings: Finding[] = [];
    const { headers } = page;
    const secure = page.url.protocol === 'https:';
    const csp = String(headers['content-security-policy'] ?? '').toLowerCase();

    if (!secure) {
        findings.push({ severity: 'high', title: 'Site does not use HTTPS' });
    } else if (!headers['strict-transport-security']) {
        findings.push({ severity: 'medium', title: 'Missing Strict-Transport-Security header' });
    }
    if (!csp) {
        findings.push({ severity: 'medium', title: 'Missing Content-Security-Policy header' });
    }
    if (!headers['x-frame-options'] && !csp.includes('frame-ancestors')) {
        findings.push({ severity: 'medium', title: 'Page can be shown inside other sites (clickjacking)' });
    }
    if (String(headers['x-content-type-options'] ?? '').toLowerCase() !== 'nosniff') {
        findings.push({ severity: 'low', title: 'Missing X-Content-Type-Options: nosniff header' });
    }
    if (!headers['referrer-policy']) {
        findings.push({ severity: 'low', title: 'Missing Referrer-Policy header' });
    }
    for (const name of ['server', 'x-powered-by']) {
        if (/\d/.test(String(headers[name] ?? ''))) {
            findings.push({ severity: 'low', title: `Software version shown in the ${name} header` });
        }
    }
    for (const cookie of headers['set-cookie'] ?? []) {
        const [pair, ...attributes] = cookie.split(';');
        const flags = attributes.map((item) => item.split('=')[0].trim().toLowerCase());
        const missing = ['Secure', 'HttpOnly', 'SameSite'].filter((flag) => !flags.includes(flag.toLowerCase()));
        if (missing.length) {
            findings.push({
                severity: missing.includes('Secure') ? 'medium' : 'low',
                title: `Cookie "${pair.split('=')[0].trim()}" is missing ${missing.join(', ')}`,
            });
        }
    }
    return findings;
}

/** Opens one page like a browser would and reviews its security settings. */
export async function checkWebsite(target: string, allowPrivate = false): Promise<Finding[]> {
    try {
        return reviewPage(await open(parseTarget(target), allowPrivate));
    } catch (error) {
        const code = String((error as NodeJS.ErrnoException).code ?? '');
        if (/CERT|SELF_SIGNED|UNABLE_TO/.test(code)) {
            return [{ severity: 'high', title: `HTTPS certificate is not trusted (${code})` }];
        }
        throw error;
    }
}
