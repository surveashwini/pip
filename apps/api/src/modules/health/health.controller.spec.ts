import { ServiceUnavailableException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HealthController } from './health.controller.js';
import { HealthService } from './health.service.js';

describe('HealthController', () => {
  let module: TestingModule;
  let controller: HealthController;

  const getHealth = vi.fn();
  const getLiveness = vi.fn();
  const getReadiness = vi.fn();

  beforeEach(async () => {
    getHealth.mockReset();
    getLiveness.mockReset();
    getReadiness.mockReset();

    module = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthService,
          useValue: {
            getHealth,
            getLiveness,
            getReadiness,
          },
        },
      ],
    }).compile();

    controller = module.get(HealthController);
  });

  afterEach(async () => {
    await module.close();
  });

  it('should return the health service response', async () => {
    const response = {
      status: 'ok',
      service: 'pip-api',
      timestamp: '2026-12-09T00:00:00.000Z',
      uptime: 10,
    };

    getHealth.mockReturnValue(response);

    expect(controller.getHealth()).toEqual(response);
    expect(getHealth).toHaveBeenCalledTimes(1);
  });

  it('should return the liveness service response', () => {
    const response = {
      status: 'ok',
      service: 'pip-api',
      timestamp: '2026-12-09T00:00:00.000Z',
      uptime: 10,
    };

    getLiveness.mockReturnValue(response);

    expect(controller.getLiveness()).toEqual(response);
    expect(getLiveness).toHaveBeenCalledTimes(1);
  });

  it('should return the healthy readiness service response', async () => {
    const response = {
      status: 'ok',
      checks: {
        database: 'up',
      },
    } as const;

    getReadiness.mockResolvedValue(response);

    await expect(controller.getReadiness()).resolves.toEqual(response);
    expect(getReadiness).toHaveBeenCalledTimes(1);
  });

  it('should throw ServiceUnavailableException when the database is unavailable', async () => {
    const response = {
      status: 'error',
      checks: {
        database: 'down',
      },
    } as const;

    getReadiness.mockResolvedValue(response);

    try {
      await controller.getReadiness();
      expect.fail('getReadiness should have thrown');
    } catch (error) {
      expect(error).toBeInstanceOf(ServiceUnavailableException);
      expect((error as ServiceUnavailableException).getStatus()).toBe(503);
      expect((error as ServiceUnavailableException).getResponse()).toEqual(response);
    }

    expect(getReadiness).toHaveBeenCalledTimes(1);
  });
});