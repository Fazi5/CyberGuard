import { PartialType } from '@nestjs/mapped-types';
import { IsIn, IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class CreateThreatDto {
    @IsString()
    @Length(1, 200)
    name: string;

    @IsIn(['malware', 'phishing', 'ddos', 'intrusion', 'ransomware'])
    type: string;

    @IsIn(['critical', 'high', 'medium', 'low'])
    severity: string;

    @IsString()
    @MaxLength(200)
    source: string;

    @IsOptional()
    @IsString()
    @MaxLength(5000)
    description?: string;

    @IsOptional()
    @IsIn(['active', 'mitigated', 'resolved'])
    status?: string;
}

export class UpdateThreatDto extends PartialType(CreateThreatDto) { }
