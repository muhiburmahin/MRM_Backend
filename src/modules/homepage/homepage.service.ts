import { Injectable } from '@nestjs/common';
import { BlogService } from '../blog/blog/blog.service';
import { FaqsService } from '../faqs/faqs/faqs.service';
import { ProductsService } from '../products/products/products.service';
import { ProjectsService } from '../projects/projects.service';
import { ServicesService } from '../services/services.service';
import { TeamService } from '../team/team.service';
import { TestimonialsService } from '../testimonials/testimonials/testimonials.service';

/**
 * One call for the public homepage. Reuses the exact same public list
 * methods (same filters, same published-only rules) as the 7 separate
 * endpoints — no new query logic, no new data rules.
 * Limits match what page.tsx actually renders: projects 6, team 4, blog 3.
 * products/services/faqs/testimonials keep their existing defaults.
 */
@Injectable()
export class HomepageService {
  constructor(
    private readonly products: ProductsService,
    private readonly services: ServicesService,
    private readonly projects: ProjectsService,
    private readonly team: TeamService,
    private readonly blog: BlogService,
    private readonly faqs: FaqsService,
    private readonly testimonials: TestimonialsService,
  ) {}

  private unwrap<T>(result: unknown): T[] {
    if (Array.isArray(result)) return result as T[];
    if (result && typeof result === 'object' && Array.isArray((result as { data?: unknown }).data)) {
      return (result as { data: T[] }).data;
    }
    return [];
  }

  async getHomepage(locale = 'en') {
    const [products, services, projects, team, blog, faqs, testimonials] =
      await Promise.all([
        this.products.listPublic({ placement: 'homepage', locale } as never),
        this.services.listPublic({ placement: 'homepage', locale } as never),
        this.projects.listPublic({ locale, page: 1, limit: 6 } as never),
        this.team.listPublic({ locale, page: 1, limit: 4 } as never),
        this.blog.listPublic({ locale, page: 1, limit: 3 } as never),
        this.faqs.listPublic({ locale } as never),
        this.testimonials.listPublic({ locale } as never),
      ]);

    return {
      products: this.unwrap(products),
      services: this.unwrap(services),
      projects: this.unwrap(projects),
      team: this.unwrap(team),
      blog: this.unwrap(blog),
      faqs: this.unwrap(faqs),
      testimonials: this.unwrap(testimonials),
    };
  }
}
