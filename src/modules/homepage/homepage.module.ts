import { Module } from '@nestjs/common';
import { BlogModule } from '../blog/blog/blog.module';
import { FaqsModule } from '../faqs/faqs/faqs.module';
import { ProductsModule } from '../products/products/products.module';
import { ProjectsModule } from '../projects/projects.module';
import { ServicesModule } from '../services/services.module';
import { TeamModule } from '../team/team.module';
import { TestimonialsModule } from '../testimonials/testimonials/testimonials.module';
import { HomepageController } from './homepage.controller';
import { HomepageService } from './homepage.service';

@Module({
  imports: [
    ProductsModule,
    ServicesModule,
    ProjectsModule,
    TeamModule,
    BlogModule,
    FaqsModule,
    TestimonialsModule,
  ],
  controllers: [HomepageController],
  providers: [HomepageService],
})
export class HomepageModule {}
