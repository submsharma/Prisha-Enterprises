import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SEO_PAGES, SeoSetting } from '../../core/models/seo.model';
import { SeoSettingsService } from '../../core/services/seo-settings.service';

@Component({
  selector: 'app-admin-seo',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './seo.html',
  styleUrl: './seo.scss',
})
export class AdminSeo implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly seoSettingsService = inject(SeoSettingsService);

  readonly pages = SEO_PAGES;
  readonly settings = signal<SeoSetting[]>([]);
  readonly selectedPageKey = signal('home');
  readonly isLoading = signal(false);
  readonly isSaving = signal(false);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  readonly form = this.formBuilder.nonNullable.group({
    meta_title: ['', [Validators.required, Validators.maxLength(70)]],
    meta_description: ['', [Validators.required, Validators.maxLength(160)]],
    keywords: ['', [Validators.maxLength(1000)]],
  });

  ngOnInit(): void {
    this.loadSettings();
  }

  get selectedPage() {
    return this.pages.find((page) => page.key === this.selectedPageKey()) || this.pages[0];
  }

  loadSettings(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.seoSettingsService.getAdminSettings().subscribe({
      next: (response) => {
        this.isLoading.set(false);
        if (!response.success) {
          this.errorMessage.set(response.message || 'Unable to load SEO settings.');
          return;
        }

        this.settings.set(response.data);
        this.setSelectedPageFields();
      },
      error: (error: { error?: { message?: string } }) => {
        this.isLoading.set(false);
        this.errorMessage.set(error?.error?.message || 'Unable to load SEO settings.');
      },
    });
  }

  selectPage(event: Event): void {
    const pageKey = (event.target as HTMLSelectElement).value;
    if (!this.pages.some((page) => page.key === pageKey)) {
      return;
    }

    this.selectedPageKey.set(pageKey);
    this.setSelectedPageFields();
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  save(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    this.seoSettingsService
      .saveSetting(this.selectedPageKey(), this.form.getRawValue())
      .subscribe({
        next: (response) => {
          this.isSaving.set(false);
          if (!response.success) {
            this.errorMessage.set(response.message || 'Unable to save SEO settings.');
            return;
          }

          const settings = this.settings().filter(
            (setting) => setting.page_key !== response.data.page_key,
          );
          this.settings.set([...settings, response.data]);
          this.successMessage.set(`${this.selectedPage.label} SEO settings saved.`);
        },
        error: (error: { error?: { message?: string } }) => {
          this.isSaving.set(false);
          this.errorMessage.set(error?.error?.message || 'Unable to save SEO settings.');
        },
      });
  }

  private setSelectedPageFields(): void {
    const page = this.selectedPage;
    const setting = this.settings().find(
      (item) => item.page_key === this.selectedPageKey(),
    );

    this.form.setValue({
      meta_title: setting?.meta_title || page.title,
      meta_description: setting?.meta_description || page.description,
      keywords: setting?.keywords || '',
    });
  }
}
