import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { CatalogMasterService } from '../../core/services/catalog-master.service';
import { Brands } from './brands';

describe('Brands', () => {
  let component: Brands;
  let fixture: ComponentFixture<Brands>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Brands],
      providers: [{
        provide: CatalogMasterService,
        useValue: {
          getPublicBrands: () => of({
            success: true,
            message: 'ok',
            data: [
              { id: 1, name: 'Kridha', active_product_count: 3, categories: 'Laminates, Plywood' },
              { id: 2, name: 'New Brand', active_product_count: 0, categories: '' },
            ],
          }),
        },
      }, provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Brands);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('displays brands returned by the public catalogue API', () => {
    expect(component.brands.map((brand) => brand.name)).toEqual(['Kridha', 'New Brand']);
    expect(component.brands[0].active_product_count).toBe(3);
    expect(component.brands[1].active_product_count).toBe(0);
  });
});
