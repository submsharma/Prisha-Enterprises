import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ProductService } from '../../core/services/product.service';
import { Products } from './products';

describe('Products', () => {
  let component: Products;
  let fixture: ComponentFixture<Products>;
  const activeProduct = {
    id: 7,
    name: 'Active Plywood',
    slug: 'active-plywood',
    category: 'Plywood',
    brand_name: 'Kridha',
    brandType: 'Distributor',
    description: 'Interior-grade plywood.',
    image: 'uploads/products/active-plywood.jpg',
    featured: 1 as const,
    status: 1 as const,
    applications: '["Furniture","Kitchens"]',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Products],
      providers: [{
        provide: ProductService,
        useValue: {
          getPublicProducts: () => of({
            success: true,
            message: 'ok',
            data: [
              activeProduct,
              {
                ...activeProduct,
                id: 8,
                name: 'Inactive Plywood',
                slug: 'inactive-plywood',
                status: 0,
              },
            ],
          }),
        },
      }, provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Products);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('lists active products from the public catalogue and hides inactive products', () => {
    expect(component.products.map((product) => product.name)).toEqual(['Active Plywood']);
    expect(component.categories).toEqual(['All', 'Plywood']);
    expect(component.brands).toEqual(['All', 'Kridha']);
    expect(component.products[0].applications).toEqual(['Furniture', 'Kitchens']);
  });
});
