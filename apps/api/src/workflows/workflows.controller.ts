import { Controller, Post, Body, Patch, Param, Get } from '@nestjs/common';
import { WorkflowsService } from './workflows.service';

@Controller('workflows')
export class WorkflowsController {
  constructor(private readonly workflowsService: WorkflowsService) {}

  @Post('trigger')
  async trigger(@Body('target') target: string) {
    return this.workflowsService.triggerScan(target);
  }

  @Patch('status/:id')
  async updateStatus(@Param('id') id: string, @Body() body: { status: string, output: any }) {
    return this.workflowsService.updateLogStatus(id, body.status, body.output);
  }

  @Get('history')
  async getHistory() {
    return this.workflowsService.getAllLogs();
  }

  @Get('alerts')
  async getAlerts() {
    return this.workflowsService.getAlerts();
  }
}
