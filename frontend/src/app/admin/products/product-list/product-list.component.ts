import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';

import { CommonModule } from '@angular/common';

import { Router, RouterLink } from '@angular/router';

import { FormsModule } from '@angular/forms';

import { ProductService } from '../../../core/services/product.service';

import { Product } from '../../../core/models/product.model';
import { finalize, timeout } from 'rxjs';

@Component({
  selector: 'app-product-list',

  standalone: true,

  imports: [CommonModule, FormsModule, RouterLink],

  templateUrl: './product-list.component.html',

  styleUrl: './product-list.component.scss',
})
export class ProductListComponent implements OnInit {

  readonly pageSize = 8;


  private readonly productsCacheKey = 'admin_products_cache';

  private productService = inject(ProductService);

  private router = inject(Router);

  products: Product[] = [];

  filteredProducts: Product[] = [];

  currentPage = 1;

  searchText = '';

  selectedCategory = 'all';

  selectedStatus = 'all';

  isLoading = false;

  errorMessage = '';

  toastMessage = '';

  updatingFeaturedProductId: number | null = null;

  updatingStatusProductId: number | null = null;

  deletingProductId: number | null = null;


  constructor(private cdr: ChangeDetectorRef) {

  }


  ngOnInit(): void {
    this.restoreCachedProducts();
    this.loadProducts();
  }

 loadProducts(): void {
  this.isLoading = this.products.length === 0;
  this.errorMessage = '';

  this.productService
    .getProducts()
    .pipe(timeout(10000))
    .subscribe({
      next: (response) => {
        this.isLoading = false;

        if (!response.success) {
          this.errorMessage =
            response.message || 'Unable to load products.';
          this.cdr.markForCheck();
          return;
        }

        // ✅ Normalize all products
        this.products = (response.data || []).map((p: any) => ({
          ...p,
          is_featured: p.is_featured ?? p.featured ?? false
        }));

        localStorage.setItem(
          this.productsCacheKey,
          JSON.stringify(this.products)
        );

        this.applyFilters();
        this.cdr.markForCheck();
      },

      error: (error) => {
        this.isLoading = false;

        this.errorMessage =
          error?.name === 'TimeoutError'
            ? 'API timeout. Check backend.'
            : error?.error?.message ||
              'Unable to load products.';
        this.cdr.markForCheck();
      }
    });
}
  applyFilters(resetPage = true): void {
    const search = this.searchText.trim().toLowerCase();

    this.filteredProducts = this.products
      .filter((product) => {
        const matchesSearch =
          !search ||
          product.name.toLowerCase().includes(search) ||
          product.brand_name?.toLowerCase().includes(search);

        const matchesCategory =
          this.selectedCategory === 'all' || product.category === this.selectedCategory;

        const matchesStatus =
          this.selectedStatus === 'all' ||
          (this.selectedStatus === 'active' && this.isActive(product)) ||
          (this.selectedStatus === 'inactive' && !this.isActive(product));

        return matchesSearch && matchesCategory && matchesStatus;
      })
      .map((p) => ({ ...p })); // 🔥 FORCE NEW OBJECT REFERENCES

    if (resetPage) {
      this.currentPage = 1;
    } else {
      this.changePage(this.currentPage);
    }
  }

  get pageCount(): number {
    return Math.max(1, Math.ceil(this.filteredProducts.length / this.pageSize));
  }

  get pageOffset(): number {
    return (this.currentPage - 1) * this.pageSize;
  }

  get paginatedProducts(): Product[] {
    return this.filteredProducts.slice(this.pageOffset, this.pageOffset + this.pageSize);
  }

  changePage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.pageCount);
  }

  get categories(): string[] {
    return [...new Set(this.products.map((product) => product.category).filter(Boolean))];
  }

  get totalProducts(): number {
    return this.products.length;
  }

  get activeProductsCount(): number {
    return this.products.filter((product) => this.isActive(product)).length;
  }

  get featuredProductsCount(): number {
    return this.products.filter((product) => this.isFeatured(product)).length;
  }

  get inactiveProductsCount(): number {
    return this.products.filter((product) => !this.isActive(product)).length;
  }

  editProduct(id: number): void {
    this.router.navigate(['/admin/products/edit', id]);
  }

  isActive(product: Product): boolean {
    return product.status === true || product.status === 1;
  }

  isFeatured(product: Product): boolean {
    return (
      product.is_featured === true ||
      product.is_featured === 1 ||
      product.featured === true ||
      product.featured === 1
    );
  }

  toggleFeatured(product: Product): void {
    if (this.updatingFeaturedProductId !== null) return;

    this.updatingFeaturedProductId = product.id;
    const wasFeatured = this.isFeatured(product);

    this.productService
      .toggleFeatured(product.id)
      .pipe(
        timeout(10000),
        finalize(() => {
          this.updatingFeaturedProductId = null;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (response) => {
          this.updatingFeaturedProductId = null;

          if (!response.success) {
            this.errorMessage = response.message || 'Unable to update featured status.';
            return;
          }

          const updatedProduct = response.data || {
            ...product,
            is_featured: !wasFeatured,
            featured: !wasFeatured,
          };

          const normalized = {
            ...updatedProduct,
            is_featured: updatedProduct.is_featured ?? updatedProduct.featured,
            featured: updatedProduct.featured ?? updatedProduct.is_featured,
          };

          this.products = this.products.map((p) => (p.id === product.id ? normalized : p));

          // 🔥 FORCE CHANGE DETECTION
          this.filteredProducts = [...this.products];
          this.applyFilters(false);

          this.showSuccessToast(
            wasFeatured ? 'Product marked as not featured.' : 'Product marked as featured.',
          );
        },

        error: (error) => {
          this.updatingFeaturedProductId = null;

          this.errorMessage =
            error?.name === 'TimeoutError'
              ? 'The featured status update timed out.'
              : error?.error?.message || 'Unable to update featured status.';
          this.cdr.markForCheck();
        },
      });
  }

  toggleStatus(product: Product): void {
    if (this.updatingStatusProductId !== null) return;

    this.updatingStatusProductId = product.id;
    const wasActive = this.isActive(product);

    this.productService
      .toggleStatus(product.id)
      .pipe(
        timeout(10000),
        finalize(() => {
          this.updatingStatusProductId = null;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (response) => {
          if (!response.success) {
            this.errorMessage = response.message || 'Unable to update product status.';
            return;
          }

          const updatedProduct = response.data || {
            ...product,
            status: !wasActive,
          };

          this.products = this.products.map((currentProduct) =>
            currentProduct.id === product.id ? updatedProduct : currentProduct,
          );
          localStorage.setItem(this.productsCacheKey, JSON.stringify(this.products));
          this.applyFilters(false);
          this.showSuccessToast(wasActive ? 'Product marked inactive.' : 'Product marked active.');
        },
        error: (error) => {
          this.errorMessage =
            error?.name === 'TimeoutError'
              ? 'The status update timed out.'
              : error?.error?.message || 'Unable to update product status.';
          this.cdr.markForCheck();
        },
      });
  }
  hideImage(event: Event): void {
    (event.target as HTMLImageElement).style.display = 'none';
  }

  private showSuccessToast(message: string): void {
    this.toastMessage = message;

    setTimeout(() => {
      this.toastMessage = '';
      this.cdr.markForCheck();
    }, 3000);
  }

  private restoreCachedProducts(): void {
    try {
      const cachedProducts = localStorage.getItem(this.productsCacheKey);

      if (!cachedProducts) {
        return;
      }

      const products = JSON.parse(cachedProducts);

      if (Array.isArray(products)) {
        this.products = products;
        this.applyFilters();
      }
    } catch {
      localStorage.removeItem(this.productsCacheKey);
    }
  }

  deleteProduct(product: Product): void {
    if (this.deletingProductId !== null) {
      return;
    }

    const confirmed = window.confirm(`Are you sure you want to delete "${product.name}"?`);

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.deletingProductId = product.id;
    this.cdr.markForCheck();

    this.productService
      .deleteProduct(product.id)
      .pipe(
        timeout(10000),
        finalize(() => {
          this.deletingProductId = null;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (response) => {
          if (!response.success) {
            this.errorMessage = response.message || 'Unable to delete product.';
            this.cdr.markForCheck();
            return;
          }

          this.products = this.products.filter((item) => item.id !== product.id);
          localStorage.setItem(this.productsCacheKey, JSON.stringify(this.products));
          this.applyFilters(false);
          this.showSuccessToast('Product deleted successfully.');
          this.cdr.markForCheck();
        },

        error: (error) => {
          this.errorMessage =
            error?.name === 'TimeoutError'
              ? 'The delete request timed out.'
              : error?.error?.message || 'Unable to delete product.';
          this.cdr.markForCheck();
        },
      });
  }
}
