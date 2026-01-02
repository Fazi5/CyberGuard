import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { IncidentsService } from './incidents.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('incidents')
@UseGuards(JwtAuthGuard)
export class IncidentsController {
    constructor(private incidentsService: IncidentsService) { }

    @Get()
    findAll() {
        return this.incidentsService.findAll();
    }

    @Get('stats')
    getStats() {
        return this.incidentsService.getStats();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.incidentsService.findOne(+id);
    }

    @Post()
    create(@Body() body: any) {
        return this.incidentsService.create(body);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() body: any) {
        return this.incidentsService.update(+id, body);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.incidentsService.remove(+id);
    }
}
