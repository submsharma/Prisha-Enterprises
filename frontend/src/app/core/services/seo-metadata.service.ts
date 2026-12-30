import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { SEO_PAGES, SeoSetting } from '../models/seo.model';
import { SeoSettingsService } from './seo-settings.service';

@Injectable({ providedIn: 'root' })
export class SeoMetadataService {
  private readonly document = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly router = inject(Router);
  private readonly title = inject(Title);
  private readonly settingsService = inject(SeoSettingsService);
  private settings = new Map<string, SeoSetting>();
  private currentUrl = this.router.url;

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.currentUrl = event.urlAfterRedirects;
        this.applyMetadata();
      });

    this.applyMetadata();
    this.settingsService.getPublicSettings().subscribe({
      next: (response) => {
        if (!response.success) {
          console.error('Unable to load SEO settings:', response.message);
          return;
        }

        this.settings = new Map(response.data.map((setting) => [setting.page_key, setting]));
        this.applyMetadata();
      },
      error: (error) => {
        console.error('Unable to load SEO settings:', error);
      },
    });
  }

  private applyMetadata(): void {
    const pathname = this.currentUrl.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';

    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
      this.title.setTitle('Admin | Prisha Enterprises');
      this.meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
      return;
    }

    this.meta.removeTag('name="robots"');
    const pageKey = pathname === '/' ? 'home' : pathname.slice(1);
    const page = SEO_PAGES.find((candidate) => candidate.key === pageKey);
    if (!page) return;

    const setting = this.settings.get(pageKey);
    const title = setting?.meta_title || page.title;
    const description = setting?.meta_description || page.description;
    const keywords = setting?.keywords.trim() || '';
    const pageUrl = this.document.location
      ? new URL(pathname, this.document.location.origin).toString()
      : pathname;

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: pageUrl });

    if (keywords) {
      this.meta.updateTag({ name: 'keywords', content: keywords });
    } else {
      this.meta.removeTag('name="keywords"');
    }

    let canonicalLink = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = this.document.createElement('link');
      canonicalLink.rel = 'canonical';
      this.document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = pageUrl;
  }
}
