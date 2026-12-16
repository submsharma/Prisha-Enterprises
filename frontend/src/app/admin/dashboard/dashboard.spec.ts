import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Product } from '../../core/models/product.model';
import { CatalogMasterService } from '../../core/services/catalog-master.service';
import { EnquiryService } from '../../core/services/enquiry.service';
import { ProductService } from '../../core/services/product.service';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        {
          provide: ProductService,
          useValue: {
            getProducts: () =>
              of({
                success: true,
                message: 'Products fetched',
                data: [
                  {
                    id: 1,
                    name: 'Plywood',
                    slug: 'plywood',
                    category: 'Boards',
                    description: null,
                    image: null,
                    status: 1,
                  } satisfies Product,
                ],
              }),
          },
        },
        {
          provide: CatalogMasterService,
          useValue: {
            getCategories: () =>
              of({
                success: true,
                message: 'Categories fetched',
                data: [
                  {
                    id: 1,
                    name: 'Boards',
                    slug: 'boards',
                    description: null,
                    image: null,
                    status: 1,
                  },
                ],
              }),
          },
        },
        {
          provide: EnquiryService,
          useValue: {
            getAll: () =>
              of({
                success: true,
                message: 'Enquiries fetched',
                data: [
                  {
                    id: 1,
                    name: 'Customer',
                    phone: '8090309996',
                    email: null,
                    location: null,
                    requirement: 'Plywood',
                    message: null,
                    status: 'New',
                    created_at: '2026-12-14T08:00:00.000Z',
                  },
                ],
              }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.stats().map((stat) => stat.value)).toEqual([1, 1, 1, 1]);
    expect(component.recentEnquiries()).toHaveLength(1);
  });
});
