import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-contact',
  styleUrl: './contact.scss',
  templateUrl: './contact.html',
})
export class Contact {
  private readonly fb = inject(FormBuilder);
  submitted = false;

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

    if (this.contactForm.invalid) {

      this.contactForm.markAllAsTouched();

      return;
    }

    console.log(
      'Static form submission:',
      this.contactForm.value
    );

    this.submitted = true;
  }

}
