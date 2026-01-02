import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ScansService } from './scans.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('scans')
@UseGuards(JwtAuthGuard)
export class ScansController {
    constructor(private scansService: ScansService) { }

    @Get()
    findAll() {
        return this.scansService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.scansService.findOne(+id);
    }

    @Post()
    runScan(@Body() body: { target: string; scanType: string }) {
        return this.scansService.runScan(body.target, body.scanType);
    }

    @Delete(':id')
    remove(@Param('id') id: string) {
        return this.scansService.remove(+id);
    }
}
