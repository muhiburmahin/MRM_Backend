import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { MailModule } from '../../common/mail/mail.module';
import { SubscribersController } from './subscribers.controller';
import { AdminSubscribersController } from './admin-subscribers.controller';
import { SubscribersService } from './subscribers.service';

@Module({
  imports: [DatabaseModule, MailModule],
  controllers: [SubscribersController, AdminSubscribersController],
  providers: [SubscribersService],
})
export class SubscribersModule {}
