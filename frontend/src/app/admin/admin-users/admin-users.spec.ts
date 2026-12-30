import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { AdminAccount } from '../../core/models/admin-account.model';
import { AdminAuthService } from '../../core/services/admin-auth.service';
import { AdminUsersService } from '../../core/services/admin-users.service';
import { AdminUsers } from './admin-users';

describe('AdminUsers', () => {
  let component: AdminUsers;
  let fixture: ComponentFixture<AdminUsers>;
  let createAccount: ReturnType<typeof vi.fn>;
  const superAdmin: AdminAccount = {
    id: 1,
    name: 'Prisha Admin',
    email: 'admin@example.com',
    role: 'Super Admin',
    status: 1,
    last_login: null,
    created_at: '2026-01-01T00:00:00.000Z',
  };
  const newAdmin: AdminAccount = {
    id: 2,
    name: 'Content Admin',
    email: 'content@example.com',
    role: 'Admin',
    status: 1,
    last_login: null,
    created_at: '2026-01-01T00:00:00.000Z',
  };

  beforeEach(async () => {
    createAccount = vi.fn(() =>
      of({ success: true, message: 'Administrator account created', data: newAdmin }),
    );

    await TestBed.configureTestingModule({
      imports: [AdminUsers],
      providers: [
        {
          provide: AdminAuthService,
          useValue: { getAdmin: () => superAdmin },
        },
        {
          provide: AdminUsersService,
          useValue: {
            getAccounts: vi.fn(() =>
              of({
                success: true,
                message: 'Accounts fetched',
                data: [superAdmin],
              }),
            ),
            createAccount,
            updateAccount: vi.fn(),
            updateStatus: vi.fn(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminUsers);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates an admin account and updates the directory', () => {
    component.form.setValue({
      name: newAdmin.name,
      email: newAdmin.email,
      password: 'SecureAdminPass123',
    });
    component.save();

    expect(createAccount).toHaveBeenCalledWith({
      name: newAdmin.name,
      email: newAdmin.email,
      password: 'SecureAdminPass123',
    });
    expect(component.accounts()).toEqual([newAdmin, superAdmin]);
  });
});
