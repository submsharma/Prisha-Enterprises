import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

import { Product, ProductPayload } from '../models/product.model';
import { environment } from '../../../environments/environment';

export interface ProductResponse {
  success: boolean;
  message: string;
  data: Product;
}

export interface ProductsResponse {
  success: boolean;
  message: string;
  data: Product[];
}

export interface ImageUploadResponse {
  success: boolean;
  message: string;
  data?: string | { image?: string; image_url?: string; url?: string; path?: string };
  image?: string;
  image_url?: string;
  url?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http = inject(HttpClient);

  private readonly API_URL = `${environment.apiUrl}/admin/products`;

  getProducts(): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(this.API_URL);
  }

  getPublicProducts(): Observable<ProductsResponse> {
    return this.http.get<ProductsResponse>(`${environment.apiUrl}/products`);
  }

  getProduct(id: number): Observable<ProductResponse> {
    return this.getProducts().pipe(
      map((response) => {
        const product = (response.data || []).find((item) => item.id === id);

        return {
          success: response.success && !!product,
          message: product ? response.message : `Product ${id} was not found.`,
          data: product as Product,
        };
      }),
    );
  }

  createProduct(product: ProductPayload): Observable<ProductResponse> {
    return this.http.post<ProductResponse>(this.API_URL, product);
  }

  updateProduct(id: number, product: ProductPayload): Observable<ProductResponse> {
    return this.http.post<ProductResponse>(`${this.API_URL}/update/${id}`, product);
  }

  deleteProduct(id: number): Observable<ProductResponse> {
    return this.http.post<ProductResponse>(`${this.API_URL}/delete/${id}`, {});
  }

  toggleFeatured(id: number): Observable<ProductResponse> {
    return this.http.post<ProductResponse>(`${this.API_URL}/featured/${id}`, {});
  }

  toggleStatus(id: number): Observable<ProductResponse> {
    return this.http.post<ProductResponse>(`${this.API_URL}/status/${id}`, {});
  }

  uploadImage(file: File): Observable<ImageUploadResponse> {
    const formData = new FormData();
    formData.append('image', file, file.name);

    return this.http.post<ImageUploadResponse>(`${this.API_URL}/upload-image`, formData);
  }
}
