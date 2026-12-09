import { describe, it, expect, vi } from 'vitest';
import { Test } from '@nestjs/testing';
import { HealthController } from './health.controller.js';
import { HealthService } from './health.service.js';

describe('HealthController', () => {
  it('should return the health service response', async () => {
    const response = {
      status: 'ok',
      service: 'pip-api',
      timestamp: '2026-12-09T00:00:00.000Z',
      uptime: 10,
    };

    const getHealth = vi.fn().mockReturnValue(response);

    const module = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthService,
          useValue: { getHealth },
        },
      ],
    }).compile();

    const controller = module.get(HealthController);

    expect(controller.getHealth()).toEqual(response);
    expect(getHealth).toHaveBeenCalledTimes(1);

    await module.close();
  });
});