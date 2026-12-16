import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { timeout } from 'rxjs';

import { CategoryMaster } from '../../../core/models/catalog-master.model';
import { Product, ProductPayload } from '../../../core/models/product.model';
import { CatalogMasterService } from '../../../core/services/catalog-master.service';
import { ProductService } from '../../../core/services/product.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss',
})
export class ProductFormComponent implements OnInit {
  private formBuilder = inject(FormBuilder);
  private catalogMasterService = inject(CatalogMasterService);
  private productService = inject(ProductService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  productId: number | null = null;
  isLoading = false;
  isSaving = false;
  isUploadingImage = false;
  isLoadingCategories = signal(false);
  errorMessage = '';
  categoryErrorMessage = signal('');
  imageFileName = '';
  imagePreviewUrl = '';
  categories = signal<CategoryMaster[]>([]);
  private currentProduct: Product | null = null;

  productForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    categoryId: [0, [Validators.required, Validators.min(1)]],
    brandId: [0],
    brandType: ['Own' as 'Own' | 'Distributor'],
    description: [''],
    image: [''],
    applications: [''],
    featured: [false],
    status: [true],
  });

  get isEditMode(): boolean {
    return this.productId !== null;
  }

  get categoryOptions(): CategoryMaster[] {
    const selectedCategoryId = this.productForm.controls.categoryId.value;
    return this.categories().filter(
      (category) => this.isCategoryActive(category) || category.id === selectedCategoryId,
    );
  }

  ngOnInit(): void {
    this.loadCategories();

    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.productId = Number(id);
      this.loadProduct();
    }
  }

  loadCategories(): void {
    this.isLoadingCategories.set(true);
    this.categoryErrorMessage.set('');

    this.catalogMasterService.getCategories().pipe(timeout(10000)).subscribe({
      next: (response) => {
        this.isLoadingCategories.set(false);

        if (!response.success) {
          this.categoryErrorMessage.set(response.message || 'Unable to load categories.');
          return;
        }

        this.categories.set(response.data || []);
        if (this.currentProduct) {
          this.productForm.controls.categoryId.setValue(this.resolveCategoryId(this.currentProduct));
        }
      },
      error: (error) => {
        this.isLoadingCategories.set(false);
        this.categoryErrorMessage.set(
          error?.name === 'TimeoutError'
            ? 'Loading categories timed out.'
            : error?.error?.message || 'Unable to load categories.',
        );
      },
    });
  }

  loadProduct(): void {
    if (!this.productId) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.productService.getProduct(this.productId).pipe(timeout(10000)).subscribe({
      next: (response) => {
        this.isLoading = false;

        if (!response.success || !response.data) {
          this.errorMessage = response.message || 'Unable to load product.';
          return;
        }

        this.patchProductForm(response.data);
      },
      error: (error) => {
        this.isLoading = false;

        if (this.loadCachedProduct()) {
          this.errorMessage =
            error?.name === 'TimeoutError'
              ? 'The latest product data could not be reached. Showing the saved catalogue copy.'
              : 'Showing the saved catalogue copy while the product service is unavailable.';
          return;
        }

        this.errorMessage =
          error?.name === 'TimeoutError'
            ? 'The product service timed out. You can still enter the product details below.'
            : error?.error?.message || 'Unable to load product. You can still enter the product details below.';
      },
    });
  }

  saveProduct(): void {
    this.errorMessage = '';

    if (this.isLoadingCategories()) {
      this.errorMessage = 'Wait for categories to finish loading before saving.';
      return;
    }

    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    const values = this.productForm.getRawValue();
    const category = this.categories().find((item) => item.id === values.categoryId);
    if (!category) {
      this.errorMessage = this.categoryErrorMessage() || 'Select a category from the list.';
      return;
    }

    const categoryBelongsToCurrentProduct =
      this.currentProduct?.category_id === category.id ||
      (!this.currentProduct?.category_id && this.currentProduct?.category === category.name);
    if (!this.isCategoryActive(category) && !categoryBelongsToCurrentProduct) {
      this.errorMessage = 'Select an active category.';
      return;
    }

    this.isSaving = true;
    const payload: ProductPayload = {
      name: values.name.trim(),
      category_id: category.id,
      category: category.name,
      brand_id: values.brandId || null,
      brand_type: values.brandType,
      description: values.description.trim(),
      image: values.image.trim() || null,
      applications: values.applications
        .split(',')
        .map((application) => application.trim())
        .filter(Boolean),
      featured: values.featured,
      is_featured: values.featured,
      status: values.status,
    };


    console.log('Payload->>>>>>>>>>:', this.productId);


    const request = this.productId
      ? this.productService.updateProduct(this.productId, payload)
      : this.productService.createProduct(payload);

    request.subscribe({
      next: (response) => {
        this.isSaving = false;

        if (!response.success) {
          this.errorMessage = response.message || 'Unable to save product.';
          return;
        }

        this.router.navigate(['/admin/products']);
      },
      error: (error) => {
        this.isSaving = false;
        this.errorMessage = error?.error?.message || 'Unable to save product.';
      },
    });
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.errorMessage = 'Please select a JPG, PNG, WEBP, or other image file.';
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage = 'Image must be smaller than 5 MB.';
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      this.imagePreviewUrl = String(reader.result || '');
      this.imageFileName = file.name;
      this.errorMessage = '';

      this.isUploadingImage = true;
      this.productService.uploadImage(file).pipe(timeout(30000)).subscribe({
        next: (response) => {
          this.isUploadingImage = false;

          if (!response.success) {
            this.errorMessage = response.message || 'Unable to upload image.';
            return;
          }

          const imageUrl = this.getUploadedImageUrl(response);

          if (!imageUrl) {
            this.errorMessage = 'Image uploaded, but the server did not return an image URL.';
            return;
          }

          this.productForm.controls.image.setValue(imageUrl);
          this.imagePreviewUrl = imageUrl;
        },
        error: (error) => {
          this.isUploadingImage = false;
          this.errorMessage =
            error?.name === 'TimeoutError'
              ? 'Image upload timed out.'
              : error?.error?.message || 'Unable to upload image.';
        },
      });
    };
    reader.onerror = () => {
      this.errorMessage = 'Unable to read the selected image.';
      input.value = '';
    };
    reader.readAsDataURL(file);
  }

  removeImage(): void {
    this.productForm.controls.image.setValue('');
    this.imageFileName = '';
    this.imagePreviewUrl = '';
  }

  private getUploadedImageUrl(response: {
    data?: string | { image?: string; image_url?: string; url?: string; path?: string };
    image?: string;
    image_url?: string;
    url?: string;
  }): string {
    if (typeof response.data === 'string') {
      return response.data;
    }

    return (
      response.data?.image_url ||
      response.data?.image ||
      response.data?.url ||
      response.data?.path ||
      response.image_url ||
      response.image ||
      response.url ||
      ''
    );
  }

  private parseApplications(applications: Product['applications']): string {
    if (Array.isArray(applications)) {
      return applications.join(', ');
    }

    if (typeof applications === 'string') {
      try {
        const parsed = JSON.parse(applications);
        return Array.isArray(parsed) ? parsed.join(', ') : applications;
      } catch {
        return applications;
      }
    }

    return '';
  }

  private toBoolean(value: boolean | 0 | 1 | undefined, fallback: boolean): boolean {
    return value === undefined || value === null ? fallback : value === true || value === 1;
  }

  isCategoryActive(category: CategoryMaster): boolean {
    return category.status === true || category.status === 1;
  }

  private resolveCategoryId(product: Product): number {
    const categories = this.categories();
    if (product.category_id && categories.some((category) => category.id === product.category_id)) {
      return product.category_id;
    }

    return categories.find((category) => category.name === product.category)?.id || 0;
  }

  private loadCachedProduct(): boolean {
    try {
      const cachedProducts = JSON.parse(localStorage.getItem('admin_products_cache') || '[]');
      const cachedProduct = Array.isArray(cachedProducts)
        ? cachedProducts.find((product: Product) => product.id === this.productId)
        : null;

      if (!cachedProduct) {
        return false;
      }

      this.patchProductForm(cachedProduct);
      return true;
    } catch {
      return false;
    }
  }

  private patchProductForm(product: Product): void {
    this.currentProduct = product;
    this.productForm.patchValue({
      name: product.name,
      categoryId: this.resolveCategoryId(product),
      brandId: product.brand_id || 0,
      brandType: (product.brandType || product.brand_type) === 'Distributor' ? 'Distributor' : 'Own',
      description: product.description || '',
      image: product.image || '',
      applications: this.parseApplications(product.applications),
      featured: this.toBoolean(product.featured ?? product.is_featured, false),
      status: this.toBoolean(product.status, true),
    });
    this.imagePreviewUrl = product.image || '';
  }
}
