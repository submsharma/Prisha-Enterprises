import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  BrandMaster,
  CatalogMasterResponse,
  CategoryMaster,
  CategoryMasterPayload,
} from '../../core/models/catalog-master.model';
import { CatalogMasterService } from '../../core/services/catalog-master.service';

interface MasterRow {
  id: number;
  name: string;
  slug?: string;
  description?: string | null;
  image?: string | null;
  status?: boolean | 0 | 1;
}

@Component({
  selector: 'app-catalog-master',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './catalog-master.html',
  styleUrl: './catalog-master.scss',
})
export class CatalogMaster implements OnInit {
  readonly pageSize = 8;
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly catalogService = inject(CatalogMasterService);

  readonly masterType = this.route.snapshot.data['master'] === 'brands' ? 'brands' : 'categories';
  readonly isCategoryMaster = this.masterType === 'categories';

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    description: [''],
    image: [''],
    status: [true],
  });

  rows = signal<MasterRow[]>([]);
  currentPage = 1;
  editingId = signal<number | null>(null);
  isLoading = signal(false);
  isSaving = signal(false);
  deletingId = signal<number | null>(null);
  errorMessage = signal('');
  successMessage = signal('');

  get title(): string {
    return this.isCategoryMaster ? 'Category Master' : 'Brand Master';
  }

  get pageCount(): number {
    return Math.max(1, Math.ceil(this.rows().length / this.pageSize));
  }

  get pageOffset(): number {
    return (this.currentPage - 1) * this.pageSize;
  }

  get paginatedRows(): MasterRow[] {
    return this.rows().slice(this.pageOffset, this.pageOffset + this.pageSize);
  }

  changePage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.pageCount);
  }

  ngOnInit(): void {
    this.loadRows();
  }

  loadRows(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    if (this.isCategoryMaster) {
      this.catalogService.getCategories().subscribe({
        next: (response) => {
          this.isLoading.set(false);
          if (!response.success) {
            this.errorMessage.set(response.message || 'Unable to load categories.');
            return;
          }

          this.rows.set(response.data);
          this.changePage(this.currentPage);
        },
        error: (error) => this.handleLoadError(error, 'categories'),
      });
      return;
    }

    this.catalogService.getBrands().subscribe({
      next: (response) => {
        this.isLoading.set(false);
        if (!response.success) {
          this.errorMessage.set(response.message || 'Unable to load brands.');
          return;
        }

        this.rows.set(response.data);
        this.changePage(this.currentPage);
      },
      error: (error) => this.handleLoadError(error, 'brands'),
    });
  }

  save(): void {
    this.successMessage.set('');
    this.errorMessage.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const values = this.form.getRawValue();
    const editingId = this.editingId();

    if (this.isCategoryMaster) {
      const payload: CategoryMasterPayload = {
        name: values.name.trim(),
        description: values.description.trim(),
        image: values.image.trim() || null,
        status: values.status,
      };
      const request = editingId
        ? this.catalogService.updateCategory(editingId, payload)
        : this.catalogService.createCategory(payload);

      request.subscribe({
        next: (response) => this.finishSave(response, 'Category'),
        error: (error) => this.handleSaveError(error, 'category'),
      });
      return;
    }

    const request = editingId
      ? this.catalogService.updateBrand(editingId, values.name.trim())
      : this.catalogService.createBrand(values.name.trim());

    request.subscribe({
      next: (response) => this.finishSave(response, 'Brand'),
      error: (error) => this.handleSaveError(error, 'brand'),
    });
  }

  edit(row: MasterRow): void {
    this.editingId.set(row.id);
    this.form.setValue({
      name: row.name,
      description: row.description || '',
      image: row.image || '',
      status: row.status === true || row.status === 1,
    });
    this.successMessage.set('');
    this.errorMessage.set('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset({ name: '', description: '', image: '', status: true });
    this.errorMessage.set('');
  }

  delete(row: MasterRow): void {
    const recordType = this.isCategoryMaster ? 'category' : 'brand';
    if (!window.confirm(`Delete ${recordType} "${row.name}"?`)) {
      return;
    }

    this.deletingId.set(row.id);
    this.errorMessage.set('');
    const request = this.isCategoryMaster
      ? this.catalogService.deleteCategory(row.id)
      : this.catalogService.deleteBrand(row.id);

    request.subscribe({
      next: (response) => {
        this.deletingId.set(null);
        if (!response.success) {
          this.errorMessage.set(response.message || `Unable to delete ${recordType}.`);
          return;
        }

        if (this.editingId() === row.id) {
          this.cancelEdit();
        }
        this.successMessage.set(`${recordType[0].toUpperCase()}${recordType.slice(1)} deleted.`);
        this.loadRows();
      },
      error: (error) => {
        this.deletingId.set(null);
        this.errorMessage.set(error?.error?.message || `Unable to delete ${recordType}.`);
      },
    });
  }

  private finishSave<T extends CategoryMaster | BrandMaster>(
    response: CatalogMasterResponse<T>,
    recordType: 'Category' | 'Brand',
  ): void {
    this.isSaving.set(false);
    if (!response.success) {
      this.errorMessage.set(response.message || `Unable to save ${recordType.toLowerCase()}.`);
      return;
    }

    this.successMessage.set(`${recordType} ${this.editingId() ? 'updated' : 'created'}.`);
    this.cancelEdit();
    this.currentPage = 1;
    this.loadRows();
  }

  private handleLoadError(error: { error?: { message?: string } }, recordType: string): void {
    this.isLoading.set(false);
    this.errorMessage.set(error?.error?.message || `Unable to load ${recordType}.`);
  }

  private handleSaveError(error: { error?: { message?: string } }, recordType: string): void {
    this.isSaving.set(false);
    this.errorMessage.set(error?.error?.message || `Unable to save ${recordType}.`);
  }
}
