import { HealthService } from './health.service.js';

describe('HealthService', () => {
  let service: HealthService;

  beforeEach(() => {
    service = new HealthService();
  });

  it('should return a healthy status', () => {
    const result = service.getHealth();

    expect(result.status).toBe('ok');
    expect(result.service).toBe('pip-api');
    expect(result.uptime).toBeGreaterThanOrEqual(0);
    expect(Number.isNaN(Date.parse(result.timestamp)))
      .toBe(false);
  });
});