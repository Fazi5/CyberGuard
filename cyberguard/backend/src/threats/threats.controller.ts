import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ThreatsService } from './threats.service';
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
    findOne(@Param('id') id: string) {
        return this.threatsService.findOne(+id);
    }

    @Post()
    create(@Body() body: any) {
        return this.threatsService.create(body);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() body: any) {
        return this.threatsService.update(+id, body);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.threatsService.remove(+id);
    }
}
