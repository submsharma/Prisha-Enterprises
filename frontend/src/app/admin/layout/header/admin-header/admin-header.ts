import { Component, EventEmitter, Output, inject } from '@angular/core';

import { Router } from '@angular/router';
import { AdminAuthService } from '../../../../core/services/admin-auth.service';
@Component({
  imports: [],
  selector: 'app-admin-header',
  styleUrl: './admin-header.scss',
  templateUrl: './admin-header.html',
})
export class AdminHeader {
  private authService = inject(AdminAuthService);

  private router = inject(Router);

  @Output()
  menuToggle = new EventEmitter<void>();

  admin = this.authService.getAdmin();

  toggleMenu(): void {
    this.menuToggle.emit();
  }

  logout(): void {
    this.authService.logout();

    this.router.navigate(['/admin/login']);
  }
}
