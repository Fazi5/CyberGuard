import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomBytes } from 'crypto';

let temporarySecret: string | undefined;

/**
 * Reads the JWT signing key from JWT_SECRET. Without one, a random key is used
 * until the server stops, so everyone has to sign in again after a restart.
 */
export function getJwtSecret(config: ConfigService): string {
    const secret = config.get<string>('JWT_SECRET')?.trim();
    if (secret) {
        return secret;
    }

    if (!temporarySecret) {
        temporarySecret = randomBytes(48).toString('hex');
        new Logger('Auth').warn(
            'JWT_SECRET is not set. Using a temporary key; see .env.example.',
        );
    }
    return temporarySecret;
}
