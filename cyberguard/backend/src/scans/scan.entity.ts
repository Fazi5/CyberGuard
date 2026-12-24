import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('scans')
export class Scan {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    target: string; // IP, domain, or system name

    @Column()
    scanType: string; // 'website' | 'vulnerability' | 'port' | 'malware' | 'compliance'

    @Column({ default: 'completed' })
    status: string; // 'running' | 'completed' | 'failed'

    @Column({ type: 'simple-json', nullable: true })
    results: {
        vulnerabilitiesFound: number;
        criticalCount: number;
        highCount: number;
        mediumCount: number;
        lowCount: number;
        simulated?: boolean;
        openPorts?: number[];
        findings?: string[];
    };

    @Column({ nullable: true })
    duration: number; // in seconds

    @CreateDateColumn()
    scannedAt: Date;
}
