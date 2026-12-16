import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { EnquiryService } from '../../core/services/enquiry.service';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-contact',
  styleUrl: './contact.scss',
  templateUrl: './contact.html',
})
export class Contact {
  private readonly fb = inject(FormBuilder);
  private readonly enquiryService = inject(EnquiryService);
  readonly submitted = signal(false);
  readonly isSubmitting = signal(false);
  readonly submitError = signal('');

  readonly contactForm = this.fb.group({

    name: [
      '',
      [
        Validators.required,
        Validators.minLength(2)
      ]
    ],

    phone: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[6-9]\d{9}$/)
      ]
    ],

    email: [
      '',
      Validators.email
    ],

    location: [
      ''
    ],

    requirement: [
      '',
      Validators.required
    ],

    message: [
      ''
    ]

  });

  submit(): void {
    this.submitError.set('');

    if (this.contactForm.invalid) {

      this.contactForm.markAllAsTouched();

      return;
    }

    const values = this.contactForm.getRawValue();
    this.isSubmitting.set(true);
    this.enquiryService.submit({
      name: values.name?.trim() || '',
      phone: values.phone?.trim() || '',
      email: values.email?.trim() || null,
      location: values.location?.trim() || null,
      requirement: values.requirement?.trim() || '',
      message: values.message?.trim() || null,
    }).subscribe({
      next: (response) => {
        this.isSubmitting.set(false);
        if (!response.success) {
          this.submitError.set(response.message || 'Unable to send your enquiry.');
          return;
        }

        this.submitted.set(true);
        const notificationSent = response.notificationSent !== false;
        void Swal.fire({
          title: notificationSent ? 'Enquiry submitted!' : 'Enquiry saved',
          text: notificationSent
            ? 'Your enquiry has been submitted. We will get back to you soon.'
            : 'Your enquiry was saved, but the email notification could not be sent. Please contact us directly.',
          icon: notificationSent ? 'success' : 'warning',
          confirmButtonText: 'OK',
          confirmButtonColor: '#1d4ed8',
        });
      },
      error: (error) => {
        this.isSubmitting.set(false);
        this.submitError.set(error?.error?.message || 'Unable to send your enquiry. Please try again.');
      },
    });
  }

}
