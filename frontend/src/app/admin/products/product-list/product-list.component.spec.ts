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
});
