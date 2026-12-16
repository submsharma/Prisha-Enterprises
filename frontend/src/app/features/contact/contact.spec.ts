import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2';
import { vi } from 'vitest';
import { environment } from '../../../environments/environment';
import { Contact } from './contact';

describe('Contact', () => {
  let component: Contact;
  let fixture: ComponentFixture<Contact>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contact],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Contact);
    component = fixture.componentInstance;
    httpTestingController = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => {
    httpTestingController.verify();
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('submits a valid contact form to the enquiry API', () => {
    const alertSpy = vi.spyOn(Swal, 'fire').mockResolvedValue({
      isConfirmed: true,
      isDenied: false,
      isDismissed: false,
    });

    component.contactForm.setValue({
      name: 'Customer Name',
      phone: '8090309996',
      email: 'customer@example.com',
      location: 'Lucknow',
      requirement: 'Plywood',
      message: 'Please share product details.',
    });

    component.submit();

    const request = httpTestingController.expectOne(`${environment.apiUrl}/enquiries`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body.name).toBe('Customer Name');
    expect(request.request.body.requirement).toBe('Plywood');
    request.flush({
      success: true,
      message: 'Enquiry submitted successfully',
      data: { id: 1 },
    });

    expect(component.submitted()).toBe(true);
    expect(component.isSubmitting()).toBe(false);
    expect(alertSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Enquiry submitted!',
        text: 'Your enquiry has been submitted. We will get back to you soon.',
        icon: 'success',
      }),
    );
  });
});
