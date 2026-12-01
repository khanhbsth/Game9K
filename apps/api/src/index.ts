import 'reflect-metadata';
import express = require('express');
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { configureApp } from './app-config';
import { resolveWebOrigin } from './cors-config';

const server = express();

const ready = NestFactory.create(
  AppModule,
  new ExpressAdapter(server),
  {
    cors: {
      origin: resolveWebOrigin(process.env.NODE_ENV, process.env.WEB_ORIGIN),
      credentials: true,
    },
  },
).then(async (app) => {
  configureApp(app);
  await app.init();
  return app;
});

// Hold requests until Nest has finished registering middleware and routes.
server.use((request, response, next) => {
  void ready.then(() => next(), next);
});

export default server;
