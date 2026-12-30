import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AdminAccount,
  AdminAccountPayload,
  AdminAccountsResponse,
} from '../models/admin-account.model';

@Injectable({ providedIn: 'root' })
export class AdminUsersService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/admin/users`;

  getAccounts(): Observable<AdminAccountsResponse<AdminAccount[]>> {
    return this.http.get<AdminAccountsResponse<AdminAccount[]>>(this.apiUrl);
  }

  createAccount(
    payload: AdminAccountPayload & { password: string },
  ): Observable<AdminAccountsResponse<AdminAccount>> {
    return this.http.post<AdminAccountsResponse<AdminAccount>>(this.apiUrl, payload);
  }

  updateAccount(
    id: number,
    payload: AdminAccountPayload,
  ): Observable<AdminAccountsResponse<AdminAccount>> {
    return this.http.put<AdminAccountsResponse<AdminAccount>>(`${this.apiUrl}/${id}`, payload);
  }

  updateStatus(
    id: number,
    status: boolean,
  ): Observable<AdminAccountsResponse<AdminAccount>> {
    return this.http.patch<AdminAccountsResponse<AdminAccount>>(
      `${this.apiUrl}/${id}/status`,
      { status },
    );
  }
}
