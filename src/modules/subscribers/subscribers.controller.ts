import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { SubscribersService } from './subscribers.service';
import { SubscribeDto } from './dto/subscribe.dto';

@ApiTags('public / subscribers')
@Controller({ path: 'subscribers', version: '1' })
export class SubscribersController {
  constructor(private readonly subscribers: SubscribersService) {}

  @Post()
  @ApiOperation({ summary: 'Subscribe (double opt-in — confirmation email is sent)' })
  subscribe(@Body() dto: SubscribeDto, @Req() req: Request) {
    const ip = typeof req.ip === 'string' ? req.ip : undefined;
    return this.subscribers.subscribe(dto, ip);
  }

  @Get('confirm')
  @ApiOperation({ summary: 'Confirm a subscription from the email link' })
  confirm(@Query('token') token: string) {
    return this.subscribers.confirm(token);
  }

  @Post('unsubscribe')
  @ApiOperation({ summary: 'Unsubscribe by email' })
  unsubscribe(@Body('email') email: string) {
    return this.subscribers.unsubscribe(email);
  }
}
