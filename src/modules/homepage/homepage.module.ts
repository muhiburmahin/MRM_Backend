import { Module } from '@nestjs/common';
import { CompanyModule } from '../company/company/company.module';
import { FaqsModule } from '../faqs/faqs/faqs.module';
import { ProductsModule } from '../products/products/products.module';
import { ProjectsModule } from '../projects/projects.module';
import { ServicesModule } from '../services/services.module';
import { SiteSettingsModule } from '../site-settings/site-settings/site-settings.module';
import { TeamModule } from '../team/team.module';
import { HomepageController } from './homepage.controller';
import { HomepageService } from './homepage.service';

@Module({
  imports: [
    ProductsModule,
    ServicesModule,
    ProjectsModule,
    FaqsModule,
    CompanyModule,
    SiteSettingsModule,
    TeamModule,
  ],
  controllers: [HomepageController],
  providers: [HomepageService],
})
export class HomepageModule {}
