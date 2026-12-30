import { Injectable } from '@nestjs/common';
import { CompanyService } from '../company/company/company.service';
import { FaqsService } from '../faqs/faqs/faqs.service';
import { ProductsService } from '../products/products/products.service';
import { ProjectsService } from '../projects/projects.service';
import { ServicesService } from '../services/services.service';
import { SiteSettingsService } from '../site-settings/site-settings/site-settings.service';
import { TeamService } from '../team/team.service';

/**
 * Aggregated public homepage payload feeding ONLY the 8 editorial sections:
 * Hero, Two Doors, Selected Work (up to 4), Services Index (top 6),
 * Own Products (EduManage BD + MediSheba BD), Process, Founder Strip, FAQ (3) + Final CTA.
 */
@Injectable()
export class HomepageService {
  constructor(
    private readonly products: ProductsService,
    private readonly services: ServicesService,
    private readonly projects: ProjectsService,
    private readonly faqs: FaqsService,
    private readonly company: CompanyService,
    private readonly siteSettings: SiteSettingsService,
    private readonly team: TeamService,
  ) {}

  private unwrap<T>(result: unknown): T[] {
    if (Array.isArray(result)) return result as T[];
    if (result && typeof result === 'object' && Array.isArray((result as { data?: unknown }).data)) {
      return (result as { data: T[] }).data;
    }
    return [];
  }

  async getHomepage(locale = 'en') {
    const [productsRes, servicesRes, projectsRes, faqsRes, company, settingsRes, teamRes] =
      await Promise.all([
        this.products
          .listPublic({ placement: 'homepage', locale, page: 1, limit: 6 } as never)
          .catch(() => ({ data: [] })),
        this.services
          .listPublic({ placement: 'homepage', locale, page: 1, limit: 6 } as never)
          .catch(() => ({ data: [] })),
        this.projects
          .listPublic({ locale, page: 1, limit: 4 } as never)
          .catch(() => ({ data: [] })),
        this.faqs
          .listPublic({ locale, page: 1, limit: 3 } as never)
          .catch(() => ({ data: [] })),
        this.company.getPublic().catch(() => null),
        this.siteSettings.getPublic().catch(() => ({ data: [] })),
        this.team
          .listPublic({ locale, page: 1, limit: 1 } as never)
          .catch(() => ({ data: [] })),
      ]);

    const settingsList = Array.isArray(settingsRes?.data) ? settingsRes.data : [];
    const homepageSetting = settingsList.find(
      (s: { key?: string }) => s.key === 'homepage.sections',
    );
    const teamList = this.unwrap(teamRes);

    return {
      products: this.unwrap(productsRes),
      services: this.unwrap(servicesRes),
      projects: this.unwrap(projectsRes),
      faqs: this.unwrap(faqsRes).slice(0, 3),
      company,
      founder: teamList[0] ?? null,
      homepageConfig: homepageSetting?.value ?? null,
    };
  }
}
