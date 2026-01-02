import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('threats')
export class Threat {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column()
    type: string; // 'malware' | 'phishing' | 'ddos' | 'intrusion' | 'ransomware'

    @Column()
    severity: string; // 'critical' | 'high' | 'medium' | 'low'

    @Column()
    source: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({ default: 'active' })
    status: string; // 'active' | 'mitigated' | 'resolved'

    @CreateDateColumn()
    detectedAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
