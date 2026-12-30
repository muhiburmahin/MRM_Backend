import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Permissions } from '../../auth/decorators/auth.decorators';
import type { AuthenticatedUser } from '../../auth/interfaces/authenticated-user.interface';
import { ThemesService } from './themes.service';
import { CreateThemeDto } from './dto/create-theme.dto';
import { UpdateThemeDto } from './dto/update-theme.dto';

@ApiTags('admin / themes')
@ApiCookieAuth()
@Controller({ path: 'admin/themes', version: '1' })
export class AdminThemesController {
  constructor(private readonly themes: ThemesService) {}

  @Get()
  @Permissions('content:read')
  list() {
    return this.themes.listAdmin();
  }

  @Get(':id')
  @Permissions('content:read')
  detail(@Param('id', ParseUUIDPipe) id: string) {
    return this.themes.findOneAdmin(id);
  }

  @Post()
  @Permissions('theme:write')
  create(@Body() dto: CreateThemeDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.themes.create(dto, actor.id);
  }

  @Patch(':id')
  @Permissions('theme:write')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateThemeDto) {
    return this.themes.update(id, dto);
  }

  @Post(':id/publish')
  @Permissions('theme:publish')
  publish(@Param('id', ParseUUIDPipe) id: string) {
    return this.themes.publish(id);
  }

  @Post(':id/activate')
  @Permissions('theme:publish')
  activate(@Param('id', ParseUUIDPipe) id: string) {
    return this.themes.activate(id);
  }

  @Delete(':id')
  @Permissions('theme:write')
  @HttpCode(200)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.themes.remove(id);
  }
}
