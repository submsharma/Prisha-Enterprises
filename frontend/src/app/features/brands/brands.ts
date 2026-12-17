import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BrandMaster } from '../../core/models/catalog-master.model';
import { CatalogMasterService } from '../../core/services/catalog-master.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-brands',
  styleUrl: './brands.scss',
  templateUrl: './brands.html',
})
export class Brands implements OnInit {
  private readonly catalogService = inject(CatalogMasterService);
  private readonly cdr = inject(ChangeDetectorRef);

  brands: BrandMaster[] = [];
  isLoading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadBrands();
  }

  loadBrands(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.catalogService.getPublicBrands().subscribe({
      next: (response) => {
        this.isLoading = false;
        if (!response.success) {
          this.errorMessage = response.message || 'Unable to load brands.';
          this.cdr.markForCheck();
          return;
        }

        this.brands = (response.data || []).map((brand) => ({
          ...brand,
          active_product_count: Number(brand.active_product_count || 0),
        }));
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = error?.error?.message || 'Unable to load brands.';
        this.cdr.markForCheck();
      },
    });
  }
}
