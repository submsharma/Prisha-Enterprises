import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  BrandMaster,
  CatalogMasterResponse,
  CategoryMaster,
  CategoryMasterPayload,
} from '../models/catalog-master.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CatalogMasterService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/admin`;

  getCategories(): Observable<CatalogMasterResponse<CategoryMaster[]>> {
    return this.http.get<CatalogMasterResponse<CategoryMaster[]>>(`${this.apiUrl}/categories`);
  }

  createCategory(payload: CategoryMasterPayload): Observable<CatalogMasterResponse<CategoryMaster>> {
    return this.http.post<CatalogMasterResponse<CategoryMaster>>(`${this.apiUrl}/categories`, payload);
  }

  updateCategory(
    id: number,
    payload: CategoryMasterPayload,
  ): Observable<CatalogMasterResponse<CategoryMaster>> {
    return this.http.put<CatalogMasterResponse<CategoryMaster>>(`${this.apiUrl}/categories/${id}`, payload);
  }

  deleteCategory(id: number): Observable<CatalogMasterResponse<null>> {
    return this.http.delete<CatalogMasterResponse<null>>(`${this.apiUrl}/categories/${id}`);
  }

  getBrands(): Observable<CatalogMasterResponse<BrandMaster[]>> {
    return this.http.get<CatalogMasterResponse<BrandMaster[]>>(`${this.apiUrl}/brands`);
  }

  getPublicBrands(): Observable<CatalogMasterResponse<BrandMaster[]>> {
    return this.http.get<CatalogMasterResponse<BrandMaster[]>>(`${environment.apiUrl}/brands`);
  }

  createBrand(name: string): Observable<CatalogMasterResponse<BrandMaster>> {
    return this.http.post<CatalogMasterResponse<BrandMaster>>(`${this.apiUrl}/brands`, { name });
  }

  updateBrand(id: number, name: string): Observable<CatalogMasterResponse<BrandMaster>> {
    return this.http.put<CatalogMasterResponse<BrandMaster>>(`${this.apiUrl}/brands/${id}`, { name });
  }

  deleteBrand(id: number): Observable<CatalogMasterResponse<null>> {
    return this.http.delete<CatalogMasterResponse<null>>(`${this.apiUrl}/brands/${id}`);
  }
}
