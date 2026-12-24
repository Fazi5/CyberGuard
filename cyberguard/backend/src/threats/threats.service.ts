import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Threat } from './threat.entity';

@Injectable()
export class ThreatsService {
    constructor(
        @InjectRepository(Threat)
        private threatsRepository: Repository<Threat>,
    ) { }

    async findAll(): Promise<Threat[]> {
        return this.threatsRepository.find({ order: { detectedAt: 'DESC' } });
    }

    async findOne(id: number): Promise<Threat> {
        const threat = await this.threatsRepository.findOne({ where: { id } });
        if (!threat) {
            throw new NotFoundException('Threat not found');
        }
        return threat;
    }

    async create(threatData: Partial<Threat>): Promise<Threat> {
        const threat = this.threatsRepository.create(threatData);
        return this.threatsRepository.save(threat);
    }

    async update(id: number, threatData: Partial<Threat>): Promise<Threat> {
        const threat = await this.findOne(id);
        return this.threatsRepository.save(Object.assign(threat, threatData));
    }

    async remove(id: number): Promise<void> {
        await this.threatsRepository.delete(id);
    }

    async getStats(): Promise<any> {
        const threats = await this.findAll();
        return {
            total: threats.length,
            critical: threats.filter(t => t.severity === 'critical').length,
            high: threats.filter(t => t.severity === 'high').length,
            medium: threats.filter(t => t.severity === 'medium').length,
            low: threats.filter(t => t.severity === 'low').length,
            active: threats.filter(t => t.status === 'active').length,
            mitigated: threats.filter(t => t.status === 'mitigated').length,
            resolved: threats.filter(t => t.status === 'resolved').length,
        };
    }
}
