
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service.js';

@Injectable()
export class HealthService {
    private readonly logger = new Logger(HealthService.name);

    constructor(
        private readonly prisma: PrismaService,
    ) { }

    getHealth() {
        return {
            status: 'ok',
            service: 'pip-api',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
        };
    }

    getLiveness() {
        return this.getHealth();
    }

    async getReadiness() {
        try {
            await this.prisma.$queryRaw`SELECT 1`;

            return {
                status: 'ok',
                checks: {
                    database: 'up',
                },
            } as const;
        } catch (error) {
            this.logger.warn('Database readiness check failed');

            return {
                status: 'error',
                checks: {
                    database: 'down',
                },
            } as const;
        }
    }
}
