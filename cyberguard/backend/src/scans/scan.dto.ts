import { IsIn, IsString, Length } from 'class-validator';

export class RunScanDto {
    @IsString()
    @Length(1, 2000)
    target: string;

    @IsIn(['website', 'vulnerability', 'port', 'malware', 'compliance'])
    scanType: string;
}
