import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { Product } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { ProductListComponent } from './product-list.component';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let deleteProduct: ReturnType<typeof vi.fn>;
  const product: Product = {
    id: 12,
    name: 'Plywood',
    slug: 'plywood',
    category: 'Boards',
    description: null,
    image: null,
    status: 1,
  };

  beforeEach(async () => {
    deleteProduct = vi.fn(() =>
      of({ success: true, message: 'Product deleted successfully', data: null }),
    );

    await TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [
        provideRouter([]),
        {
          provide: ProductService,
          useValue: { deleteProduct },
        },
      ],
    }).compileComponents();

    vi.stubGlobal('localStorage', {
      setItem: vi.fn(),
      getItem: vi.fn(),
      removeItem: vi.fn(),
    });

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    component.products = [product];
    component.filteredProducts = [product];
    vi.spyOn(window, 'confirm').mockReturnValue(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('removes a deleted product from the current list and cache', () => {
    component.deleteProduct(product);

    expect(deleteProduct).toHaveBeenCalledWith(product.id);
    expect(component.products).toEqual([]);
    expect(component.filteredProducts).toEqual([]);
    expect(localStorage.setItem).toHaveBeenCalledWith('admin_products_cache', '[]');
  });

  it('paginates products and resets to the first page when filters change', () => {
    component.products = Array.from({ length: 11 }, (_, index) => ({
      ...product,
      id: index + 1,
      name: `Plywood ${index + 1}`,
    }));
    component.applyFilters();
    component.changePage(2);

    expect(component.pageCount).toBe(2);
    expect(component.paginatedProducts).toHaveLength(1);
    expect(component.paginatedProducts[0].id).toBe(11);

    component.searchText = 'Plywood 1';
    component.applyFilters();

    expect(component.currentPage).toBe(1);
    expect(component.paginatedProducts.map(({ id }) => id)).toEqual([1, 10, 11]);
  });
});
