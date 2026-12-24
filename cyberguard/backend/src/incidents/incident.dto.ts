import { PartialType } from '@nestjs/mapped-types';
import { IsIn, IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class CreateIncidentDto {
    @IsString()
    @Length(1, 200)
    title: string;

    @IsString()
    @MaxLength(5000)
    description: string;

    @IsIn(['data_breach', 'unauthorized_access', 'malware', 'policy_violation', 'other'])
    category: string;

    @IsIn(['critical', 'high', 'medium', 'low'])
    severity: string;

    @IsOptional()
    @IsIn(['open', 'investigating', 'resolved', 'closed'])
    status?: string;

    @IsOptional()
    @IsString()
    @MaxLength(200)
    reportedBy?: string;

    @IsOptional()
    @IsString()
    @MaxLength(200)
    assignedTo?: string;
}

export class UpdateIncidentDto extends PartialType(CreateIncidentDto) { }
