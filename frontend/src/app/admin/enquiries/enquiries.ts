import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Enquiry, EnquiryStatus } from '../../core/models/enquiry.model';
import { EnquiryService } from '../../core/services/enquiry.service';

@Component({
  selector: 'app-enquiries',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './enquiries.html',
  styleUrl: './enquiries.scss',
})
export class Enquiries implements OnInit {
  private readonly enquiryService = inject(EnquiryService);

  readonly enquiries = signal<Enquiry[]>([]);
  readonly isLoading = signal(false);
  readonly updatingId = signal<number | null>(null);
  readonly errorMessage = signal('');
  readonly statuses: EnquiryStatus[] = ['New', 'Contacted', 'In Progress', 'Converted', 'Closed'];

  get newEnquiriesCount(): number {
    return this.enquiries().filter((enquiry) => enquiry.status === 'New').length;
  }

  ngOnInit(): void {
    this.loadEnquiries();
  }

  loadEnquiries(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.enquiryService.getAll().subscribe({
      next: (response) => {
        this.isLoading.set(false);
        if (!response.success) {
          this.errorMessage.set(response.message || 'Unable to load enquiries.');
          return;
        }

        this.enquiries.set(response.data);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(error?.error?.message || 'Unable to load enquiries.');
      },
    });
  }

  onStatusChange(enquiry: Enquiry, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    const status = this.statuses.find((option) => option === value);
    if (!status) {
      this.errorMessage.set('Select a valid enquiry status.');
      return;
    }

    if (this.updatingId() !== null) {
      return;
    }

    this.updatingId.set(enquiry.id);
    this.errorMessage.set('');

    this.enquiryService.updateStatus(enquiry.id, status).subscribe({
      next: (response) => {
        this.updatingId.set(null);
        if (!response.success) {
          this.errorMessage.set(response.message || 'Unable to update enquiry.');
          return;
        }

        this.enquiries.update((items) =>
          items.map((item) => (item.id === enquiry.id ? response.data : item)),
        );
      },
      error: (error) => {
        this.updatingId.set(null);
        this.errorMessage.set(error?.error?.message || 'Unable to update enquiry.');
      },
    });
  }
}
