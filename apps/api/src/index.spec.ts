import { jest } from '@jest/globals';
import type { INestApplication } from '@nestjs/common';
import type { Request, Response } from 'express';
import { createServerlessHandler } from './index';

describe('Vercel serverless handler', () => {
  it('initializes Nest once and shares the bootstrap across concurrent requests', async () => {
    const expressHandler = jest.fn();
    const app = {
      getHttpAdapter: () => ({
        getInstance: () => expressHandler,
      }),
    } as unknown as INestApplication;
    const createApp = jest.fn().mockResolvedValue(app);
    const handler = createServerlessHandler(createApp);
    const requestA = {} as Request;
    const responseA = {} as Response;
    const requestB = {} as Request;
    const responseB = {} as Response;

    await Promise.all([
      handler(requestA, responseA),
      handler(requestB, responseB),
    ]);

    expect(createApp).toHaveBeenCalledTimes(1);
    expect(expressHandler).toHaveBeenNthCalledWith(1, requestA, responseA);
    expect(expressHandler).toHaveBeenNthCalledWith(2, requestB, responseB);
  });

  it('retries bootstrap after an initialization failure', async () => {
    const expressHandler = jest.fn();
    const app = {
      getHttpAdapter: () => ({
        getInstance: () => expressHandler,
      }),
    } as unknown as INestApplication;
    const createApp = jest.fn()
      .mockRejectedValueOnce(new Error('temporary bootstrap failure'))
      .mockResolvedValueOnce(app);
    const handler = createServerlessHandler(createApp);

    await expect(handler({} as Request, {} as Response))
      .rejects.toThrow('temporary bootstrap failure');
    await handler({} as Request, {} as Response);

    expect(createApp).toHaveBeenCalledTimes(2);
    expect(expressHandler).toHaveBeenCalledTimes(1);
  });
});
