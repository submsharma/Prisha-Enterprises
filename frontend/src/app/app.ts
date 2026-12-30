import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Header } from './layout/header/header';
import { WhatsappButton } from './layout/whatsapp-button/whatsapp-button';
import { Footer } from './layout/footer/footer';
import { SeoMetadataService } from './core/services/seo-metadata.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, WhatsappButton, Footer],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('frontend');
  private readonly router = inject(Router);
  readonly isAdminRoute = signal(false);

  constructor() {
    inject(SeoMetadataService);
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        const url = (event as NavigationEnd).urlAfterRedirects;
        this.isAdminRoute.set(url.startsWith('/admin'));
      });

    this.isAdminRoute.set(this.router.url.startsWith('/admin'));
  }
}
