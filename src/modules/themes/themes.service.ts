import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ContentStatus, Prisma, ThemeMode } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import type { CreateThemeDto } from './dto/create-theme.dto';
import type { UpdateThemeDto } from './dto/update-theme.dto';

const REQUIRED_COLOR_KEYS = [
  'primary', 'primaryForeground', 'accent', 'background', 'surface',
  'text', 'muted', 'border', 'success', 'warning', 'danger',
] as const;

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio (1–21)। black/white = 21, একই রং = 1। */
export function contrastRatio(a: string, b: string): number {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

/** Schema-র নিয়ম: text/background জোড়া WCAG AA (4.5:1) ফেল করলে save হবে না। */
export function assertThemeContrast(colors: Record<string, string>): { textOnBackground: number; textOnSurface: number } {
  for (const key of REQUIRED_COLOR_KEYS) {
    if (typeof colors[key] !== 'string' || !HEX_RE.test(colors[key])) {
      throw new BadRequestException(`colors.${key} must be a 6-digit hex color, e.g. #087FC4`);
    }
  }
  const textOnBackground = contrastRatio(colors.text, colors.background);
  const textOnSurface = contrastRatio(colors.text, colors.surface);
  if (textOnBackground < 4.5 || textOnSurface < 4.5) {
    throw new BadRequestException(
      `Theme fails WCAG AA: text/background contrast ${textOnBackground.toFixed(2)}:1, text/surface ${textOnSurface.toFixed(2)}:1 (minimum 4.5:1)`,
    );
  }
  return { textOnBackground, textOnSurface };
}

@Injectable()
export class ThemesService {
  private readonly logger = new Logger(ThemesService.name);

  constructor(private readonly prisma: PrismaService) {}

  /** Public: চালু থিম (না থাকলে null — frontend built-in থিম ব্যবহার করবে)। */
  async getActive() {
    const theme = await this.prisma.theme.findFirst({
      where: { isActive: true, status: ContentStatus.PUBLISHED },
      select: { id: true, name: true, colors: true, darkColors: true, defaultMode: true, radius: true, tokens: true },
    });
    return theme ?? null;
  }

  async listAdmin() {
    return this.prisma.theme.findMany({ orderBy: { updatedAt: 'desc' } });
  }

  async findOneAdmin(id: string) {
    const theme = await this.prisma.theme.findUnique({ where: { id } });
    if (!theme) throw new NotFoundException('Theme not found');
    return theme;
  }

  async create(dto: CreateThemeDto, actorId?: string) {
    const report = assertThemeContrast(dto.colors);
    return this.prisma.theme.create({
      data: {
        name: dto.name,
        colors: dto.colors as Prisma.InputJsonValue,
        darkColors: (dto.darkColors ?? null) as Prisma.InputJsonValue,
        defaultMode: dto.defaultMode ?? ThemeMode.LIGHT,
        radius: dto.radius ?? '0.5rem',
        tokens: (dto.tokens ?? {}) as Prisma.InputJsonValue,
        contrastReport: report as Prisma.InputJsonValue,
        createdById: actorId ?? null,
      },
    });
  }

  async update(id: string, dto: UpdateThemeDto) {
    await this.findOneAdmin(id);
    const data: Prisma.ThemeUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.colors !== undefined) {
      const report = assertThemeContrast(dto.colors);
      data.colors = dto.colors as Prisma.InputJsonValue;
      data.contrastReport = report as Prisma.InputJsonValue;
    }
    if (dto.darkColors !== undefined) data.darkColors = dto.darkColors as Prisma.InputJsonValue;
    if (dto.defaultMode !== undefined) data.defaultMode = dto.defaultMode;
    if (dto.radius !== undefined) data.radius = dto.radius;
    if (dto.tokens !== undefined) data.tokens = dto.tokens as Prisma.InputJsonValue;
    return this.prisma.theme.update({ where: { id }, data });
  }

  async publish(id: string) {
    await this.findOneAdmin(id);
    return this.prisma.theme.update({
      where: { id },
      data: { status: ContentStatus.PUBLISHED, publishedAt: new Date() },
    });
  }

  /** Activate: একটাই active থাকবে — transaction-এ বাকি সব নিষ্ক্রিয় করুন। */
  async activate(id: string) {
    const theme = await this.findOneAdmin(id);
    if (theme.status !== ContentStatus.PUBLISHED) {
      throw new BadRequestException('Only a PUBLISHED theme can be activated. Publish it first.');
    }
    return this.prisma.$transaction(async (tx) => {
      await tx.theme.updateMany({ where: { isActive: true }, data: { isActive: false } });
      return tx.theme.update({ where: { id }, data: { isActive: true } });
    });
  }

  async remove(id: string) {
    const theme = await this.findOneAdmin(id);
    if (theme.isActive) throw new BadRequestException('Cannot delete the active theme. Activate another theme first.');
    return this.prisma.theme.delete({ where: { id } });
  }
}
