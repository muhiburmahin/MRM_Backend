import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ThemesService } from './themes.service';

@ApiTags('public / themes')
@Controller({ path: 'themes', version: '1' })
export class ThemesController {
  constructor(private readonly themes: ThemesService) {}

  @Get('active')
  @ApiOperation({ summary: 'Active published theme (null when none — use built-in themes)' })
  getActive() {
    return this.themes.getActive();
  }
}
