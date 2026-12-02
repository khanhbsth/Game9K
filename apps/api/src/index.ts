import 'reflect-metadata';
import type { Request, Response } from 'express';
import { NestFactory } from '@nestjs/core';
import type { INestApplication } from '@nestjs/common';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configureApp } from './app-config.js';
import { resolveApiCorsOrigins } from './cors-config.js';
async function bootstrapApp(): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule, new ExpressAdapter(), {
    cors: {
      origin: resolveApiCorsOrigins(process.env.NODE_ENV, process.env.WEB_ORIGIN, process.env.GAME9K_ALLOWED_GAME_ORIGINS),
      credentials: true,
    },
  });
  configureApp(app);
  await app.init();
  return app;
}
export function createServerlessHandler(createApp: () => Promise<INestApplication>):
  (request: Request, response: Response) => Promise<void> {
  let appPromise: Promise<INestApplication> | undefined;
  return async (request: Request, response: Response): Promise<void> => {
    if (!appPromise) {
      appPromise = createApp().catch((error: unknown) => { appPromise = undefined; throw error; });
    }
    const app = await appPromise;
    const expressHandler = app.getHttpAdapter().getInstance();
    expressHandler(request, response);
  };
}
export default createServerlessHandler(bootstrapApp);
