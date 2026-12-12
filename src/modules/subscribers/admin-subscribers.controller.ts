import { Controller, Get, Header, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { SubscriberStatus } from '@prisma/client';
import { Permissions } from '../../auth/decorators/auth.decorators';
import { SubscribersService } from './subscribers.service';

@ApiTags('admin / subscribers')
@ApiCookieAuth()
@Controller({ path: 'admin/subscribers', version: '1' })
export class AdminSubscribersController {
  constructor(private readonly subscribers: SubscribersService) {}

  @Get()
  @Permissions('subscriber:read')
  list(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: SubscriberStatus,
  ) {
    return this.subscribers.listAdmin(Number(page) || 1, Number(limit) || 20, status);
  }

  @Get('export')
  @Permissions('subscriber:export')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="subscribers.csv"')
  exportCsv() {
    return this.subscribers.exportCsv();
  }
}
