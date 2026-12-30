import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminAccount, AdminAccountPayload } from '../../core/models/admin-account.model';
import { AdminAuthService } from '../../core/services/admin-auth.service';
import { AdminUsersService } from '../../core/services/admin-users.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.scss',
})
export class AdminUsers implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly adminAuthService = inject(AdminAuthService);
  private readonly adminUsersService = inject(AdminUsersService);

  readonly accounts = signal<AdminAccount[]>([]);
  readonly editingId = signal<number | null>(null);
  readonly currentAdminId = this.adminAuthService.getAdmin()?.id ?? null;
  readonly isSuperAdmin = this.adminAuthService.getAdmin()?.role === 'Super Admin';
  readonly isLoading = signal(false);
  readonly isSaving = signal(false);
  readonly updatingStatusId = signal<number | null>(null);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(190)]],
    password: ['', [Validators.required, Validators.minLength(12)]],
  });

  ngOnInit(): void {
    if (this.isSuperAdmin) {
      this.loadAccounts();
    } else {
      this.errorMessage.set('Only an active Super Admin can manage administrator accounts.');
    }
  }

  loadAccounts(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.adminUsersService.getAccounts().subscribe({
      next: (response) => {
        this.isLoading.set(false);
        if (!response.success) {
          this.errorMessage.set(response.message || 'Unable to load administrator accounts.');
          return;
        }
        this.accounts.set(response.data);
      },
      error: (error: { error?: { message?: string } }) => {
        this.isLoading.set(false);
        this.errorMessage.set(error?.error?.message || 'Unable to load administrator accounts.');
      },
    });
  }

  edit(account: AdminAccount): void {
    this.editingId.set(account.id);
    this.form.controls.password.clearValidators();
    this.form.controls.password.addValidators(Validators.minLength(12));
    this.form.controls.password.updateValueAndValidity();
    this.form.setValue({ name: account.name, email: account.email, password: '' });
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.form.controls.password.setValidators([Validators.required, Validators.minLength(12)]);
    this.form.reset({ name: '', email: '', password: '' });
    this.errorMessage.set('');
  }

  save(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const values = this.form.getRawValue();
    const payload: AdminAccountPayload = {
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      ...(values.password ? { password: values.password } : {}),
    };
    const editingId = this.editingId();
    const request = editingId
      ? this.adminUsersService.updateAccount(editingId, payload)
      : this.adminUsersService.createAccount({
          ...payload,
          password: values.password,
        });

    request.subscribe({
      next: (response) => {
        this.isSaving.set(false);
        if (!response.success) {
          this.errorMessage.set(response.message || 'Unable to save administrator account.');
          return;
        }

        const accounts = this.accounts().filter((account) => account.id !== response.data.id);
        this.accounts.set([...accounts, response.data].sort((left, right) => left.name.localeCompare(right.name)));
        this.successMessage.set(
          editingId ? 'Administrator account updated.' : 'Administrator account created.',
        );
        this.cancelEdit();
      },
      error: (error: { error?: { message?: string } }) => {
        this.isSaving.set(false);
        this.errorMessage.set(error?.error?.message || 'Unable to save administrator account.');
      },
    });
  }

  isActive(account: AdminAccount): boolean {
    return account.status === true || account.status === 1;
  }

  toggleStatus(account: AdminAccount): void {
    if (account.id === this.currentAdminId || this.updatingStatusId() !== null) {
      return;
    }

    const nextStatus = !this.isActive(account);
    const action = nextStatus ? 'activate' : 'deactivate';
    if (!window.confirm(`Are you sure you want to ${action} ${account.name}'s account?`)) {
      return;
    }

    this.errorMessage.set('');
    this.updatingStatusId.set(account.id);
    this.adminUsersService.updateStatus(account.id, nextStatus).subscribe({
      next: (response) => {
        this.updatingStatusId.set(null);
        if (!response.success) {
          this.errorMessage.set(response.message || 'Unable to update account status.');
          return;
        }

        this.accounts.set(
          this.accounts()
            .map((item) => (item.id === response.data.id ? response.data : item))
            .sort((left, right) => Number(this.isActive(right)) - Number(this.isActive(left))
              || left.name.localeCompare(right.name)),
        );
        this.successMessage.set(response.message);
      },
      error: (error: { error?: { message?: string } }) => {
        this.updatingStatusId.set(null);
        this.errorMessage.set(error?.error?.message || 'Unable to update account status.');
      },
    });
  }
}
