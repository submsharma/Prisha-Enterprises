import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Product } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { environment } from '../../../environments/environment';


@Component({
  imports: [FormsModule, RouterLink],
  standalone: true,
  selector: 'app-products',
  styleUrl: './products.scss',
  templateUrl: './products.html',
})
export class Products implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly apiOrigin = environment.apiUrl.replace(/\/api\/?$/, '');

  products: Product[] = [];
  isLoading = true;
  errorMessage = '';

  selectedCategory = 'All';

  selectedBrand = 'All';

  searchTerm = '';

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getPublicProducts().subscribe({
      next: (response) => {
        this.isLoading = false;

        if (!response.success) {
          this.errorMessage = response.message || 'Unable to load products.';
          this.cdr.markForCheck();
          return;
        }

        this.products = (response.data || [])
          .filter((product) => product.status === true || Number(product.status) === 1)
          .map((product) => ({
            ...product,
            category: product.category || '',
            brand: product.brand || product.brand_name || '',
            brandType: product.brandType || product.brand_type || '',
            featured:
              product.featured === true ||
              Number(product.featured ?? product.is_featured) === 1,
            applications: this.parseApplications(product.applications),
          }));
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error?.error?.message || 'Unable to load products.';
        this.cdr.markForCheck();
      },
    });
  }

  get categories(): string[] {
    const categories = this.products
      .map((product) => product.category)
      .filter((category): category is string => !!category);

    return ['All', ...new Set(categories)];
  }

  get brands(): string[] {
    const brands = this.products
      .map((product) => product.brand || product.brand_name)
      .filter((brand): brand is string => !!brand);

    return ['All', ...new Set(brands)];
  }

  get filteredProducts(): Product[] {

    const search = this.searchTerm
      .trim()
      .toLowerCase();

    return this.products.filter(product => {

      const matchesCategory =
        this.selectedCategory === 'All' ||
        product.category === this.selectedCategory;

      const matchesBrand =
        this.selectedBrand === 'All' ||
        (product.brand ?? product.brand_name) === this.selectedBrand;

      const descriptionText = product.description?.toLowerCase() ?? '';

      const matchesSearch =
        !search ||
        product.name.toLowerCase().includes(search) ||
        product.category.toLowerCase().includes(search) ||
        descriptionText.includes(search);

      return (
        matchesCategory &&
        matchesBrand &&
        matchesSearch
      );

    });

  }


  selectCategory(category: string): void {

    this.selectedCategory = category;

  }


  selectBrand(brand: string): void {

    this.selectedBrand = brand;

  }


  clearFilters(): void {

    this.selectedCategory = 'All';

    this.selectedBrand = 'All';

    this.searchTerm = '';

  }

  getProductImage(product: Product): string {
    const image = product.image?.trim();
    if (!image) {
      return this.getFallbackImage(product);
    }

    if (/^(https?:)?\/\//i.test(image) || image.startsWith('data:') || image.startsWith('assets/')) {
      return image;
    }

    if (image.startsWith('/assets/')) {
      return image;
    }

    const path = image.replace(/^\/+/, '');
    const uploadPath = path.startsWith('uploads/')
      ? path
      : `uploads/products/${path}`;
    return `${this.apiOrigin}/${uploadPath}`;
  }

  onProductImageError(event: Event, product: Product): void {
    const image = event.target as HTMLImageElement;
    if (image.dataset['fallbackApplied']) {
      return;
    }

    image.dataset['fallbackApplied'] = 'true';
    image.src = this.getFallbackImage(product);
  }

  private getFallbackImage(product: Product): string {
    const category = product.category.toLowerCase();
    if (category.includes('laminat')) {
      return 'assets/images/products/laminate.jpg';
    }
    if (category.includes('hardware')) {
      return 'assets/images/products/hardware.jpg';
    }
    return 'assets/images/products/plywood.jpg';
  }

  private parseApplications(applications: Product['applications']): string[] {
    if (Array.isArray(applications)) {
      return applications;
    }

    if (typeof applications !== 'string' || !applications.trim()) {
      return [];
    }

    try {
      const parsed = JSON.parse(applications);
      return Array.isArray(parsed)
        ? parsed.filter((application): application is string => typeof application === 'string')
        : [];
    } catch {
      return applications.split(',').map((application) => application.trim()).filter(Boolean);
    }
  }


  getProductWhatsAppUrl(product: Product): string {

    const phone = '918090309996';

    const brandName = product.brand ?? product.brand_name ?? 'Prisha Enterprises';

    const message =
      `Hello Prisha Enterprises,%0A%0A` +
      `I am interested in ${product.name}.%0A` +
      `Brand: ${brandName}%0A` +
      `Category: ${product.category}%0A%0A` +
      `Please share product details and pricing.`;

    return `https://wa.me/${phone}?text=${message}`;

  }

}
