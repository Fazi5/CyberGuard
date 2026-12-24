import { BadGatewayException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Scan } from './scan.entity';
import { checkWebsite, Finding, Severity } from './website-check';

@Injectable()
export class ScansService {
    constructor(
        @InjectRepository(Scan)
        private scansRepository: Repository<Scan>,
        private config: ConfigService,
    ) { }

    async findAll(): Promise<Scan[]> {
        return this.scansRepository.find({ order: { scannedAt: 'DESC' } });
    }

    async findOne(id: number): Promise<Scan> {
        const scan = await this.scansRepository.findOne({ where: { id } });
        if (!scan) {
            throw new NotFoundException('Scan not found');
        }
        return scan;
    }

    async runScan(target: string, scanType: string): Promise<Scan> {
        if (scanType === 'website') {
            return this.runWebsiteCheck(target);
        }

        // The other scan types are demos: they return random results.
        const duration = Math.floor(Math.random() * 30) + 5;

        const criticalCount = Math.floor(Math.random() * 3);
        const highCount = Math.floor(Math.random() * 5);
        const mediumCount = Math.floor(Math.random() * 8);
        const lowCount = Math.floor(Math.random() * 12);

        const findings = this.generateFindings(scanType, criticalCount, highCount, mediumCount);
        const openPorts = scanType === 'port' ? this.generateOpenPorts() : undefined;

        const scan = this.scansRepository.create({
            target,
            scanType,
            status: 'completed',
            duration,
            results: {
                simulated: true,
                vulnerabilitiesFound: criticalCount + highCount + mediumCount + lowCount,
                criticalCount,
                highCount,
                mediumCount,
                lowCount,
                openPorts,
                findings,
            },
        });

        return this.scansRepository.save(scan);
    }

    /** A real check: opens the page once and reviews its security settings. */
    private async runWebsiteCheck(target: string): Promise<Scan> {
        const started = Date.now();
        const allowPrivate = this.config.get('ALLOW_PRIVATE_TARGETS') === 'true';
        let findings: Finding[];
        try {
            findings = await checkWebsite(target, allowPrivate);
        } catch (error) {
            throw new BadGatewayException(`Could not check this site: ${(error as Error).message}`);
        }

        const count = (severity: Severity) => findings.filter((item) => item.severity === severity).length;
        return this.scansRepository.save(this.scansRepository.create({
            target,
            scanType: 'website',
            status: 'completed',
            duration: Math.ceil((Date.now() - started) / 1000),
            results: {
                simulated: false,
                vulnerabilitiesFound: findings.length,
                criticalCount: count('critical'),
                highCount: count('high'),
                mediumCount: count('medium'),
                lowCount: count('low'),
                findings: findings.map((item) => `[${item.severity.toUpperCase()}] ${item.title}`),
            },
        }));
    }

    private generateFindings(scanType: string, critical: number, high: number, medium: number): string[] {
        const findings: string[] = [];

        const criticalFindings = [
            'SQL Injection vulnerability detected',
            'Remote Code Execution possible',
            'Authentication bypass found',
            'Exposed admin credentials',
        ];

        const highFindings = [
            'Cross-Site Scripting (XSS) vulnerability',
            'Insecure direct object reference',
            'Missing rate limiting',
            'Weak password policy',
            'Outdated SSL/TLS version',
        ];

        const mediumFindings = [
            'Missing security headers',
            'Information disclosure in error messages',
            'Insecure cookie configuration',
            'Directory listing enabled',
            'Verbose error messages',
        ];

        for (let i = 0; i < critical && i < criticalFindings.length; i++) {
            findings.push(`[CRITICAL] ${criticalFindings[i]}`);
        }
        for (let i = 0; i < high && i < highFindings.length; i++) {
            findings.push(`[HIGH] ${highFindings[i]}`);
        }
        for (let i = 0; i < medium && i < mediumFindings.length; i++) {
            findings.push(`[MEDIUM] ${mediumFindings[i]}`);
        }

        return findings;
    }

    private generateOpenPorts(): number[] {
        const commonPorts = [21, 22, 23, 25, 53, 80, 110, 143, 443, 993, 995, 3306, 3389, 5432, 8080, 8443];
        const numPorts = Math.floor(Math.random() * 6) + 2;
        const shuffled = commonPorts.sort(() => 0.5 - Math.random());
        return shuffled.slice(0, numPorts).sort((a, b) => a - b);
    }

    async remove(id: number): Promise<void> {
        await this.scansRepository.delete(id);
    }
}
