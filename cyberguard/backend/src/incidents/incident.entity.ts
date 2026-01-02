import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('incidents')
export class Incident {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    title: string;

    @Column({ type: 'text' })
    description: string;

    @Column()
    category: string; // 'data_breach' | 'unauthorized_access' | 'malware' | 'policy_violation' | 'other'

    @Column()
    severity: string; // 'critical' | 'high' | 'medium' | 'low'

    @Column({ default: 'open' })
    status: string; // 'open' | 'investigating' | 'resolved' | 'closed'

    @Column({ nullable: true })
    reportedBy: string;

    @Column({ nullable: true })
    assignedTo: string;

    @CreateDateColumn()
    reportedAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}
