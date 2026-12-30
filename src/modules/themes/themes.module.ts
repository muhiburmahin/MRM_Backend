import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { ThemesController } from './themes.controller';
import { AdminThemesController } from './admin-themes.controller';
import { ThemesService } from './themes.service';

@Module({
  imports: [DatabaseModule],
  controllers: [ThemesController, AdminThemesController],
  providers: [ThemesService],
})
export class ThemesModule {}
