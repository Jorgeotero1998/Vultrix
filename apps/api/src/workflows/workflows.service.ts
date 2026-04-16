import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import Redis from 'ioredis';

@Injectable()
export class WorkflowsService {
  private redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

  constructor(private prisma: PrismaService) {}

  async triggerScan(target: string) {
    const log = await this.prisma.executionLog.create({
      data: {
        status: 'RUNNING',
        output: { message: 'Iniciando escaneo remoto' },
        workflow: {
          create: {
            name: 'Security Scan',
            config: { target },
            orgId: 'default-org'
          }
        }
      }
    });

    await this.redis.publish('vultrix_tasks', JSON.stringify({
      logId: log.id,
      target: target,
      task_type: 'SECURITY_SCAN'
    }));

    return { message: 'Escaneo encolado', executionId: log.id };
  }

  async updateLogStatus(logId: string, status: string, output: any) {
    const updatedLog = await this.prisma.executionLog.update({
      where: { id: logId },
      data: { status, output },
      include: { workflow: true }
    });

    // LÓGICA DE ALERTAS: Si encuentra puertos, creamos una amenaza
    if (output.scan_results && output.scan_results.vulnerabilities_found > 0) {
      await this.prisma.threatAlert.create({
        data: {
          type: 'OPEN_PORTS_DETECTED',
          severity: output.scan_results.threat_level || 'MEDIUM',
          payload: output.scan_results,
          orgId: updatedLog.workflow.orgId
        }
      });
      console.log(`[ALERTA] Amenaza detectada en ${output.target}!`);
    }

    return updatedLog;
  }

  async getAllLogs() {
    return await this.prisma.executionLog.findMany({
      orderBy: { createdAt: 'desc' },
      include: { workflow: true }
    });
  }

  // NUEVO: Ver alertas activas
  async getAlerts() {
    return await this.prisma.threatAlert.findMany({
      orderBy: { createdAt: 'desc' }
    });
  }
}
