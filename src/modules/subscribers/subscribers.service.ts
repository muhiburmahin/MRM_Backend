import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { createHash, randomBytes } from 'node:crypto';
import { SubscriberStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { MailService } from '../../common/mail/mail.service';
import type { SubscribeDto } from './dto/subscribe.dto';

const SITE_URL = (process.env.APP_URL || process.env.PROD_APP_URL || 'https://mrminfotech.com').replace(/\/$/, '');

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class SubscribersService {
  private readonly logger = new Logger(SubscribersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  private async sendConfirmEmail(email: string, token: string): Promise<void> {
    const confirmUrl = `${SITE_URL}/newsletter/confirm?token=${token}`;
    const sent = await this.mail.sendNewsletterConfirmation(email, confirmUrl);
    if (!sent) {
      this.logger.warn(`Newsletter confirm email NOT sent to ${email} — check MAIL_ENABLED / SMTP. Subscriber stays PENDING.`);
    }
  }

  /** সবসময় একই উত্তর — ইমেইল আছে কি না, বাইরে থেকে বোঝা যাবে না। */
  async subscribe(dto: SubscribeDto, ip?: string) {
    if (dto.consentGiven !== true) throw new BadRequestException('Consent is required to subscribe.');
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.subscriber.findUnique({ where: { email } });

    if (existing?.status === SubscriberStatus.CONFIRMED) {
      return { message: 'If this email is subscribed, it will stay subscribed. Check your inbox for updates.' };
    }

    const token = randomBytes(32).toString('hex');
    const ipHash = ip ? createHash('sha256').update(ip).digest('hex') : null;

    if (existing) {
      // PENDING / UNSUBSCRIBED / BOUNCED — আবার confirm পাঠান (নতুন token)।
      await this.prisma.subscriber.update({
        where: { email },
        data: {
          status: SubscriberStatus.PENDING,
          confirmTokenHash: hashToken(token),
          consentAt: new Date(),
          locale: dto.locale ?? existing.locale,
          source: dto.source ?? existing.source,
          ipHash,
          confirmedAt: null,
          unsubscribedAt: null,
        },
      });
    } else {
      await this.prisma.subscriber.create({
        data: {
          email,
          status: SubscriberStatus.PENDING,
          confirmTokenHash: hashToken(token),
          consentAt: new Date(),
          locale: dto.locale ?? null,
          source: dto.source ?? null,
          ipHash,
        },
      });
    }

    await this.sendConfirmEmail(email, token);
    return { message: 'Please check your inbox and confirm your subscription.' };
  }

  async confirm(token: string) {
    if (!token || token.length < 32) throw new BadRequestException('Invalid confirmation token.');
    const row = await this.prisma.subscriber.findFirst({
      where: { confirmTokenHash: hashToken(token), status: SubscriberStatus.PENDING },
    });
    if (!row) throw new NotFoundException('Confirmation link is invalid or already used.');
    await this.prisma.subscriber.update({
      where: { id: row.id },
      data: { status: SubscriberStatus.CONFIRMED, confirmedAt: new Date() },
    });
    return { message: 'Subscription confirmed. Welcome to the MRM InfoTech newsletter.' };
  }

  async unsubscribe(email: string) {
    const clean = email.trim().toLowerCase();
    const row = await this.prisma.subscriber.findUnique({ where: { email: clean } });
    if (!row) return { message: 'If this email was subscribed, it has been unsubscribed.' };
    await this.prisma.subscriber.update({
      where: { id: row.id },
      data: { status: SubscriberStatus.UNSUBSCRIBED, unsubscribedAt: new Date() },
    });
    return { message: 'You have been unsubscribed.' };
  }

  async listAdmin(page = 1, limit = 20, status?: SubscriberStatus) {
    const take = Math.min(Math.max(limit, 1), 100);
    const skip = (Math.max(page, 1) - 1) * take;
    const where = status ? { status } : {};
    const [items, total] = await Promise.all([
      this.prisma.subscriber.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take }),
      this.prisma.subscriber.count({ where }),
    ]);
    return { items, total, page, limit: take };
  }

  async exportCsv(): Promise<string> {
    const rows = await this.prisma.subscriber.findMany({
      where: { status: SubscriberStatus.CONFIRMED },
      orderBy: { createdAt: 'asc' },
      select: { email: true, locale: true, source: true, confirmedAt: true },
    });
    const lines = ['email,locale,source,confirmedAt'];
    for (const r of rows) {
      lines.push([r.email, r.locale ?? '', r.source ?? '', r.confirmedAt?.toISOString() ?? ''].join(','));
    }
    return lines.join('\n');
  }
}
