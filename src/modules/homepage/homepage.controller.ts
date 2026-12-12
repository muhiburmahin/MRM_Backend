import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../auth/decorators/auth.decorators';
import { HomepageService } from './homepage.service';

/** Public, read-only. One call replacing the 7 homepage list calls. */
@ApiTags('homepage')
@Public()
@Controller({ path: 'homepage', version: '1' })
export class HomepageController {
  constructor(private readonly homepage: HomepageService) {}

  @Get()
  @ApiOperation({ summary: 'All public homepage lists in one call' })
  get(@Query('locale') locale = 'en') {
    return this.homepage.getHomepage(locale);
  }
}
