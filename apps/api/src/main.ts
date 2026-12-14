import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  app.setGlobalPrefix('api/v1');

  app.enableCors({
    origin: config.get<string>(
      'FRONTEND_URL',
      'http://localhost:5173',
    ),
  });

  const port = Number(config.get('PORT', 3000));
  app.enableShutdownHooks();
  await app.listen(port);
}
await bootstrap();
