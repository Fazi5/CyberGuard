import { Controller, Get, Post, Delete, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ScansService } from './scans.service';
import { RunScanDto } from './scan.dto';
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
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.scansService.findOne(id);
    }

    @Post()
    runScan(@Body() body: RunScanDto) {
        return this.scansService.runScan(body.target, body.scanType);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.scansService.remove(id);
    }
}
