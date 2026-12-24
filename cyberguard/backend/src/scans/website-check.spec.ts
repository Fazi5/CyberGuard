import { checkWebsite, isPublicAddress, parseTarget, reviewPage } from './website-check';

describe('website check', () => {
    it('only accepts public addresses', () => {
        for (const address of ['127.0.0.1', '10.1.2.3', '172.16.0.1', '192.168.1.1', '169.254.169.254',
            '100.64.0.1', '0.0.0.0', '::1', '::', 'fe80::1', 'fd00::1', '::ffff:127.0.0.1', '2002:7f00:1::', 'nonsense']) {
            expect([address, isPublicAddress(address)]).toEqual([address, false]);
        }
        expect(isPublicAddress('8.8.8.8')).toBe(true);
        expect(isPublicAddress('2606:4700:4700::1111')).toBe(true);
    });

    it.each(['http://127.0.0.1', 'http://localhost', 'http://[::1]', 'http://2130706433', 'http://169.254.169.254/latest'])(
        'refuses %s', async (target) => {
            await expect(checkWebsite(target)).rejects.toThrow('not on the public Internet');
        });

    it('refuses other ports and other kinds of address', async () => {
        await expect(checkWebsite('http://example.com:22')).rejects.toThrow('standard web ports');
        expect(() => parseTarget('file:///etc/passwd')).toThrow('Only http and https');
        expect(parseTarget('example.com').href).toBe('https://example.com/');
    });

    it('finds nothing wrong with a well configured page', () => {
        expect(reviewPage({
            url: new URL('https://example.com'),
            status: 200,
            headers: {
                'strict-transport-security': 'max-age=31536000',
                'content-security-policy': "default-src 'self'; frame-ancestors 'none'",
                'x-content-type-options': 'nosniff',
                'referrer-policy': 'no-referrer',
                'set-cookie': ['id=1; Secure; HttpOnly; SameSite=Lax'],
            },
        })).toEqual([]);
    });

    it('reports missing settings', () => {
        const titles = reviewPage({
            url: new URL('http://example.com'),
            status: 200,
            headers: { server: 'nginx/1.18.0', 'set-cookie': ['id=1; HttpOnly'] },
        }).map((finding) => finding.title);
        expect(titles).toContain('Site does not use HTTPS');
        expect(titles).toContain('Software version shown in the server header');
        expect(titles).toContain('Cookie "id" is missing Secure, SameSite');
        expect(titles.join()).not.toContain('1.18.0');
    });
});
