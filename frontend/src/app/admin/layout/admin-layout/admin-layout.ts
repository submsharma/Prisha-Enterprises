import { Component } from '@angular/core';

import { RouterOutlet } from '@angular/router';
import { AdminHeader } from '../header/admin-header/admin-header';
import { AdminSidebar } from '../sidebar/admin-sidebar/admin-sidebar';



@Component({
  standalone: true,
  imports: [RouterOutlet, AdminHeader,AdminSidebar ],
  selector: 'app-admin-layout',
  styleUrl: './admin-layout.scss',
  templateUrl: './admin-layout.html',
})
export class AdminLayout {
  sidebarCollapsed = false;

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }
}
