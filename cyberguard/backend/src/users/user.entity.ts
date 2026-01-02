import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    username: string;

    @Column()
    password: string;

    @Column({ default: 'analyst' })
    role: string; // 'admin' | 'analyst' | 'viewer'

    @CreateDateColumn()
    createdAt: Date;
}
