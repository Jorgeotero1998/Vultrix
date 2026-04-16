import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { WorkflowsService } from './workflows/workflows.service';
import { WorkflowsController } from './workflows/workflows.controller';

@Module({
  imports: [PrismaModule],
  controllers: [WorkflowsController],
  providers: [WorkflowsService],
})
export class AppModule {}
