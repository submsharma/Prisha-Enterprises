import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data?: {
    token: string;
    admin: AdminUser;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AdminAuthService {

  private http = inject(HttpClient);

  private readonly API_URL =
    `${environment.apiUrl}/admin/auth`;


  login(
    email: string,
    password: string
  ): Observable<LoginResponse> {

    return this.http.post<LoginResponse>(
      `${this.API_URL}/login`,
      {
        email,
        password
      }
    );

  }


  isLoggedIn(): boolean {

    return !!localStorage.getItem('admin_token');

  }


  getToken(): string | null {

    return localStorage.getItem('admin_token');

  }


  getAdmin(): AdminUser | null {

    const admin = localStorage.getItem('admin_user');

    if (!admin) {
      return null;
    }

    try {

      return JSON.parse(admin) as AdminUser;

    } catch {

      return null;

    }

  }


  logout(): void {

    localStorage.removeItem('admin_token');

    localStorage.removeItem('admin_user');

  }

}