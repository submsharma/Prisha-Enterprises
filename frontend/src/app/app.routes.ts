import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },

  {
    path: 'about',
    loadComponent: () => import('./features/about/about').then((m) => m.About),
  },

  {
    path: 'products',
    loadComponent: () => import('./features/products/products').then((m) => m.Products),
  },

  {
    path: 'brands',
    loadComponent: () => import('./features/brands/brands').then((m) => m.Brands),
  },

  {
    path: 'interior-solutions',
    loadComponent: () => import('./features/interiors/interiors').then((m) => m.Interiors),
  },

  {
    path: 'contracting',
    loadComponent: () => import('./features/contracting/contracting').then((m) => m.Contracting),
  },

  {
    path: 'projects',
    loadComponent: () => import('./features/projects/projects').then((m) => m.Projects),
  },

  {
    path: 'contact',
    loadComponent: () => import('./features/contact/contact').then((m) => m.Contact),
  },

  {
    path: 'admin/login',
    loadComponent: () => import('./admin/login/admin-login/admin-login').then((m) => m.AdminLogin),
  },

  {
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./admin/layout/admin-layout/admin-layout').then((m) => m.AdminLayout),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./admin/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'products',

        loadComponent: () =>
          import('./admin/products/product-list/product-list.component').then(
            (m) => m.ProductListComponent,
          ),
      },
      {
        path: 'products/add',
        loadComponent: () =>
          import('./admin/products/product-form/product-form.component').then(
            (m) => m.ProductFormComponent,
          ),
      },
      {
        path: 'products/edit/:id',
        loadComponent: () =>
          import('./admin/products/product-form/product-form.component').then(
            (m) => m.ProductFormComponent,
          ),
      },
    ],
  },

  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full',
  },

  {
    path: '**',
    redirectTo: '',
  },
];
