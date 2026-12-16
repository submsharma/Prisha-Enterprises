import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Enquiry, EnquiryPayload, EnquiryResponse, EnquiryStatus } from '../models/enquiry.model';

@Injectable({
  providedIn: 'root',
})
export class EnquiryService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}`;

  submit(payload: EnquiryPayload): Observable<EnquiryResponse<Enquiry>> {
    return this.http.post<EnquiryResponse<Enquiry>>(`${this.apiUrl}/enquiries`, payload);
  }

  getAll(): Observable<EnquiryResponse<Enquiry[]>> {
    return this.http.get<EnquiryResponse<Enquiry[]>>(`${this.apiUrl}/admin/enquiries`);
  }

  updateStatus(id: number, status: EnquiryStatus): Observable<EnquiryResponse<Enquiry>> {
    return this.http.patch<EnquiryResponse<Enquiry>>(
      `${this.apiUrl}/admin/enquiries/${id}/status`,
      { status },
    );
  }
}
