import { Controller, Get, Post, Patch, Delete, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ThreatsService } from './threats.service';
import { CreateThreatDto, UpdateThreatDto } from './threat.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('threats')
@UseGuards(JwtAuthGuard)
export class ThreatsController {
    constructor(private threatsService: ThreatsService) { }

    @Get()
    findAll() {
        return this.threatsService.findAll();
    }

    @Get('stats')
    getStats() {
        return this.threatsService.getStats();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.threatsService.findOne(id);
    }

    @Post()
    create(@Body() body: CreateThreatDto) {
        return this.threatsService.create(body);
    }

    @Patch(':id')
    update(@Param('id', ParseIntPipe) id: number, @Body() body: UpdateThreatDto) {
        return this.threatsService.update(id, body);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.threatsService.remove(id);
    }
}
