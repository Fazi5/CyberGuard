import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Threat } from './threat.entity';
import { ThreatsService } from './threats.service';
import { ThreatsController } from './threats.controller';

@Module({
    imports: [TypeOrmModule.forFeature([Threat])],
    providers: [ThreatsService],
    controllers: [ThreatsController],
    exports: [ThreatsService],
})
export class ThreatsModule { }
