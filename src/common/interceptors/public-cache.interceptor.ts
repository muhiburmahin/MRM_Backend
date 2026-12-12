import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  Optional,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { IS_PUBLIC_KEY } from '../../auth/auth.constants';
import { PublicMemoryCacheService } from '../cache/public-memory-cache.service';

/** Published-content resources identical for every anonymous visitor. */
const CACHEABLE_PREFIXES = [
  '/api/v1/homepage',
  '/api/v1/services',
  '/api/v1/products',
  '/api/v1/projects',
  '/api/v1/case-studies',
  '/api/v1/blog',
  '/api/v1/team',
  '/api/v1/testimonials',
  '/api/v1/faqs',
  '/api/v1/company',
  '/api/v1/navigation',
  '/api/v1/site-settings',
  '/api/v1/careers',
  '/api/v1/pages',
  '/api/v1/redirects',
  '/api/v1/sitemap-data',
];

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export const PUBLIC_CACHE_CONTROL = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=300';
const MEMORY_TTL_MS = 3_600_000;

@Injectable()
export class PublicCacheInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    @Optional() private readonly memoryCache?: PublicMemoryCacheService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();

    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();
    const rawUrl = req.originalUrl || req.url || '';
    const path = rawUrl.split('?')[0];

    // Any successful admin mutation flushes warm in-memory public cache immediately
    if (MUTATING_METHODS.has(req.method) && path.startsWith('/api/v1/admin/')) {
      return next.handle().pipe(
        tap(() => {
          this.memoryCache?.clear();
        }),
      );
    }

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const cacheable =
      isPublic &&
      req.method === 'GET' &&
      CACHEABLE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`)) &&
      !req.headers?.authorization &&
      !req.headers?.cookie &&
      req.query?.preview === undefined;

    if (!cacheable) return next.handle();

    // Serve from warm instance memory cache if present (skips Neon DB completely)
    const cached = this.memoryCache?.get(rawUrl);
    if (cached !== undefined) {
      if (!res.headersSent) {
        res.setHeader('Cache-Control', PUBLIC_CACHE_CONTROL);
        res.setHeader('Vary', 'Accept-Encoding, Origin');
        res.setHeader('X-MRM-Cache', 'HIT');
      }
      return of(cached);
    }

    return next.handle().pipe(
      tap((body) => {
        if (!res.headersSent && res.statusCode === 200) {
          res.setHeader('Cache-Control', PUBLIC_CACHE_CONTROL);
          res.setHeader('Vary', 'Accept-Encoding, Origin');
          res.setHeader('X-MRM-Cache', 'MISS');
          if (body !== undefined) {
            this.memoryCache?.set(rawUrl, body, MEMORY_TTL_MS);
          }
        }
      }),
    );
  }
}
