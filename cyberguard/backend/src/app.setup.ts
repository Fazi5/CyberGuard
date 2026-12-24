import { INestApplication, ValidationPipe } from '@nestjs/common';

/** Settings shared by the real server and the tests. */
export function configureApp(app: INestApplication) {
    app.enableCors({
        origin: 'http://localhost:5173',
        credentials: true,
    });
    // Only the fields listed in the DTO classes get through.
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
}
