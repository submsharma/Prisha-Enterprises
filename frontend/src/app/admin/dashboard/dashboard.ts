import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable, catchError, forkJoin, map, of } from 'rxjs';
import { Enquiry, EnquiryStatus } from '../../core/models/enquiry.model';
import { CategoryMaster } from '../../core/models/catalog-master.model';
import { Product } from '../../core/models/product.model';
import { CatalogMasterService } from '../../core/services/catalog-master.service';
import { EnquiryService } from '../../core/services/enquiry.service';
import { ProductService } from '../../core/services/product.service';

interface DashboardResource<T> {
  value: T | null;
  error: string | null;
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  selector: 'app-dashboard',
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
})
export class Dashboard implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly catalogMasterService = inject(CatalogMasterService);
  private readonly enquiryService = inject(EnquiryService);
  private loadSequence = 0;

  readonly products = signal<Product[]>([]);
  readonly categories = signal<CategoryMaster[]>([]);
  readonly enquiries = signal<Enquiry[]>([]);
  readonly productsAvailable = signal(false);
  readonly categoriesAvailable = signal(false);
  readonly enquiriesAvailable = signal(false);
  readonly isLoading = signal(false);
  readonly errorMessage = signal('');

  readonly stats = computed(() => [
    {
      title: 'Total Products',
      value: this.productsAvailable() ? this.products().length : null,
      icon: '▣',
      accent: 'blue',
    },
    {
      title: 'Active Products',
      value: this.productsAvailable()
        ? this.products().filter((product) => product.status === true || product.status === 1).length
        : null,
      icon: '✓',
      accent: 'green',
    },
    {
      title: 'Categories',
      value: this.categoriesAvailable() ? this.categories().length : null,
      icon: '◈',
      accent: 'purple',
    },
    {
      title: 'New Enquiries',
      value: this.enquiriesAvailable()
        ? this.enquiries().filter((enquiry) => enquiry.status === 'New').length
        : null,
      icon: '✉',
      accent: 'orange',
    },
  ]);

  readonly recentEnquiries = computed(() => this.enquiries().slice(0, 5));

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    const sequence = ++this.loadSequence;
    this.isLoading.set(true);
    this.errorMessage.set('');

    forkJoin({
      products: this.loadResource(this.productService.getProducts(), 'Unable to load products.'),
      categories: this.loadResource(
        this.catalogMasterService.getCategories(),
        'Unable to load categories.',
      ),
      enquiries: this.loadResource(this.enquiryService.getAll(), 'Unable to load enquiries.'),
    }).subscribe({
      next: ({ products, categories, enquiries }) => {
        if (sequence !== this.loadSequence) {
          return;
        }

        this.productsAvailable.set(products.value !== null);
        this.categoriesAvailable.set(categories.value !== null);
        this.enquiriesAvailable.set(enquiries.value !== null);
        this.products.set(products.value || []);
        this.categories.set(categories.value || []);
        this.enquiries.set(enquiries.value || []);
        this.errorMessage.set(
          [products.error, categories.error, enquiries.error].filter(Boolean).join(' '),
        );
        this.isLoading.set(false);
      },
      error: () => {
        if (sequence !== this.loadSequence) {
          return;
        }

        this.errorMessage.set('Unable to load dashboard data.');
        this.isLoading.set(false);
      },
    });
  }

  statusClass(status: EnquiryStatus): string {
    return status.toLowerCase().replace(/\s+/g, '-');
  }

  private loadResource<T>(
    request: Observable<{ success: boolean; message: string; data: T }>,
    fallbackMessage: string,
  ): Observable<DashboardResource<T>> {
    return request.pipe(
      map((response) =>
        response.success
          ? { value: response.data, error: null }
          : { value: null, error: response.message || fallbackMessage },
      ),
      catchError((error) =>
        of({
          value: null,
          error: error?.error?.message || fallbackMessage,
        }),
      ),
    );
  }
}
