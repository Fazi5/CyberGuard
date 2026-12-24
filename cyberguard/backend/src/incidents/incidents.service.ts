import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Incident } from './incident.entity';

@Injectable()
export class IncidentsService {
    constructor(
        @InjectRepository(Incident)
        private incidentsRepository: Repository<Incident>,
    ) { }

    async findAll(): Promise<Incident[]> {
        return this.incidentsRepository.find({ order: { reportedAt: 'DESC' } });
    }

    async findOne(id: number): Promise<Incident> {
        const incident = await this.incidentsRepository.findOne({ where: { id } });
        if (!incident) {
            throw new NotFoundException('Incident not found');
        }
        return incident;
    }

    async create(incidentData: Partial<Incident>): Promise<Incident> {
        const incident = this.incidentsRepository.create(incidentData);
        return this.incidentsRepository.save(incident);
    }

    async update(id: number, incidentData: Partial<Incident>): Promise<Incident> {
        const incident = await this.findOne(id);
        return this.incidentsRepository.save(Object.assign(incident, incidentData));
    }

    async remove(id: number): Promise<void> {
        await this.incidentsRepository.delete(id);
    }

    async getStats(): Promise<any> {
        const incidents = await this.findAll();
        return {
            total: incidents.length,
            open: incidents.filter(i => i.status === 'open').length,
            investigating: incidents.filter(i => i.status === 'investigating').length,
            resolved: incidents.filter(i => i.status === 'resolved').length,
            closed: incidents.filter(i => i.status === 'closed').length,
        };
    }
}
