import { IsString, Length, Matches, MaxLength } from 'class-validator';

export class RegisterDto {
    @IsString()
    @Length(3, 30)
    @Matches(/^[\w.-]+$/, {
        message: 'username can only have letters, numbers, dots, dashes and underscores',
    })
    username: string;

    // bcrypt ignores everything after 72 bytes.
    @IsString()
    @Length(8, 72)
    password: string;
}

export class LoginDto {
    @IsString()
    @MaxLength(100)
    username: string;

    @IsString()
    @MaxLength(200)
    password: string;
}
