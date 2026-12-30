import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SeoSetting, SeoSettingsResponse } from '../models/seo.model';

@Injectable({ providedIn: 'root' })
export class SeoSettingsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/seo`;

  getPublicSettings(): Observable<SeoSettingsResponse<SeoSetting[]>> {
    return this.http.get<SeoSettingsResponse<SeoSetting[]>>(this.apiUrl);
  }

  getAdminSettings(): Observable<SeoSettingsResponse<SeoSetting[]>> {
    return this.http.get<SeoSettingsResponse<SeoSetting[]>>(`${this.apiUrl}/admin`);
  }

  saveSetting(
    pageKey: string,
    payload: Pick<SeoSetting, 'meta_title' | 'meta_description' | 'keywords'>,
  ): Observable<SeoSettingsResponse<SeoSetting>> {
    return this.http.put<SeoSettingsResponse<SeoSetting>>(
      `${this.apiUrl}/admin/${encodeURIComponent(pageKey)}`,
      payload,
    );
  }
}
