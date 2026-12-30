import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { SeoSetting } from '../../core/models/seo.model';
import { SeoSettingsService } from '../../core/services/seo-settings.service';
import { AdminSeo } from './seo';

describe('AdminSeo', () => {
  let component: AdminSeo;
  let fixture: ComponentFixture<AdminSeo>;
  let saveSetting: ReturnType<typeof vi.fn>;
  const homeSetting: SeoSetting = {
    page_key: 'home',
    meta_title: 'Prisha Enterprises Search Title',
    meta_description: 'Search description managed from the admin page.',
    keywords: 'plywood, interior solutions',
  };

  beforeEach(async () => {
    saveSetting = vi.fn((_pageKey: string, payload: Omit<SeoSetting, 'page_key'>) =>
      of({
        success: true,
        message: 'SEO settings saved',
        data: { page_key: 'home', ...payload },
      }),
    );

    await TestBed.configureTestingModule({
      imports: [AdminSeo],
      providers: [
        {
          provide: SeoSettingsService,
          useValue: {
            getAdminSettings: vi.fn(() =>
              of({ success: true, message: 'SEO settings fetched', data: [homeSetting] }),
            ),
            saveSetting,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminSeo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads and saves editable page metadata', () => {
    expect(component.form.getRawValue()).toEqual({
      meta_title: homeSetting.meta_title,
      meta_description: homeSetting.meta_description,
      keywords: homeSetting.keywords,
    });

    component.form.controls.keywords.setValue('custom keyword');
    component.save();

    expect(saveSetting).toHaveBeenCalledWith('home', {
      meta_title: homeSetting.meta_title,
      meta_description: homeSetting.meta_description,
      keywords: 'custom keyword',
    });
    expect(component.successMessage()).toBe('Home SEO settings saved.');
  });
});
