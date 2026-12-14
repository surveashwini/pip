
import { Test } from '@nestjs/testing';
import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
} from 'vitest';
import { TestingModule } from '@nestjs/testing';
import { HealthService } from './health.service.js';
import { PrismaService } from '../../infrastructure/database/prisma.service.js';

describe('HealthService', () => {
  let service: HealthService;
  let module: TestingModule;

  const queryRaw = vi.fn();

  beforeEach(async () => {
    queryRaw.mockReset();

    module = await Test.createTestingModule({
      providers: [
        HealthService,
        {
          provide: PrismaService,
          useValue: {
            $queryRaw: queryRaw,
          },
        },
      ],
    }).compile();

    service = module.get(HealthService);
  });

  afterEach(async () => {
    await module.close();
  });

  it('should report application liveness', () => {
    expect(service.getLiveness()).toMatchObject({
      status: 'ok',
      service: 'pip-api',
    });

    expect(queryRaw).not.toHaveBeenCalled();
  });

  it('should report database as up', async () => {
    queryRaw.mockResolvedValue([{ result: 1 }]);

    await expect(
      service.getReadiness(),
    ).resolves.toEqual({
      status: 'ok',
      checks: {
        database: 'up',
      },
    });

    expect(queryRaw).toHaveBeenCalledTimes(1);
  });

  it('should report database as down', async () => {
    queryRaw.mockRejectedValue(
      new Error('Database unavailable'),
    );

    await expect(
      service.getReadiness(),
    ).resolves.toEqual({
      status: 'error',
      checks: {
        database: 'down',
      },
    });
  });

  it('should remain alive during database failure', async () => {
    queryRaw.mockRejectedValue(
      new Error('Database unavailable'),
    );

    await service.getReadiness();

    expect(service.getLiveness().status).toBe('ok');
  });

  it('should report healthy after database recovery', async () => {
    queryRaw
      .mockRejectedValueOnce(
        new Error('Database unavailable'),
      )
      .mockResolvedValueOnce([{ result: 1 }]);

    expect(
      (await service.getReadiness()).status,
    ).toBe('error');

    expect(
      (await service.getReadiness()).status,
    ).toBe('ok');
  });
});
