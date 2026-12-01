import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { resolveWebOrigin } from './cors-config';

async function bootstrap(): Promise<void> {
  const webOrigin = resolveWebOrigin(process.env.NODE_ENV, process.env.WEB_ORIGIN);
  const app = await NestFactory.create(AppModule, { cors: { origin: webOrigin, credentials: true } });
  app.setGlobalPrefix('v1');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  const port = Number(process.env.API_PORT ?? 4000);
  await app.listen(port, '0.0.0.0');
  // eslint-disable-next-line no-console
  console.log(`GAME9K API listening on :${port}/v1`);
}
void bootstrap();
