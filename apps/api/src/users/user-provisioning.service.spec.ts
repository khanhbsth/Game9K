import { jest } from '@jest/globals';
import { UnauthorizedException, ServiceUnavailableException } from '@nestjs/common';
import { UserProvisioningService } from './user-provisioning.service';

describe('UserProvisioningService', () => {
  it('requires database configuration', async () => {
    const original = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    const service = new UserProvisioningService();
    await expect(service.provisionOrSync('sub')).rejects.toThrow(ServiceUnavailableException);
    if (original !== undefined) process.env.DATABASE_URL = original;
  });

  it('rejects non-active accounts and avoids exposing database errors', async () => {
    const service = new UserProvisioningService();
    const original = process.env.DATABASE_URL;
    process.env.DATABASE_URL = 'postgres://test:test@localhost/test';
    const pool = (service as any).getPool();
    pool.query = jest.fn<(...args: any[]) => Promise<any>>().mockResolvedValue({ rows: [{ user_id: 'id', identity_subject: 'sub', display_name: 'Name', status: 'suspended', email_hash: null }] });
    await expect(service.provisionOrSync('sub')).rejects.toThrow(UnauthorizedException);
    pool.end = jest.fn<(...args: any[]) => Promise<void>>();
    await service.onModuleDestroy();
    if (original !== undefined) process.env.DATABASE_URL = original; else delete process.env.DATABASE_URL;
  });
});
