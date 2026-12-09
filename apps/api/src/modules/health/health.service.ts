import { Injectable } from '@nestjs/common';

@Injectable()
export class HealthService {
    getHealth() {
        return {
            status: 'ok',
            service: 'pip-api',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
        };
    }
}
