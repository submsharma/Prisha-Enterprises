import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Project, ProjectService } from '../../core/services/project.service';

interface PendingPhoto {
  file: File;
  previewUrl: string;
}

@Component({
  selector: 'app-admin-projects',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './projects.html',
  styleUrl: './projects.scss',
})
export class AdminProjects implements OnInit, OnDestroy {
  readonly pageSize = 6;
  private readonly projectService = inject(ProjectService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly categories = ['Residential', 'Commercial', 'Kitchen', 'Turnkey'];
  readonly projects: Project[] = [];
  currentPage = 1;
  readonly existingPhotos: string[] = [];
  readonly pendingPhotos: PendingPhoto[] = [];
  title = '';
  category = '';
  location = '';
  duration = '';
  description = '';
  services = '';
  editingId: number | null = null;
  isLoading = false;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  get pageCount(): number {
    return Math.max(1, Math.ceil(this.projects.length / this.pageSize));
  }

  get pageOffset(): number {
    return (this.currentPage - 1) * this.pageSize;
  }

  get paginatedProjects(): Project[] {
    return this.projects.slice(this.pageOffset, this.pageOffset + this.pageSize);
  }

  changePage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.pageCount);
  }

  ngOnInit(): void {
    this.loadProjects();
  }

  ngOnDestroy(): void {
    this.clearPendingPhotos();
  }

  loadProjects(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.projectService.getAdminProjects().subscribe({
      next: (response) => {
        this.isLoading = false;
        if (!response.success) {
          this.errorMessage = response.message || 'Unable to load projects.';
          this.cdr.markForCheck();
          return;
        }

        this.projects.splice(0, this.projects.length, ...(response.data || []));
        this.changePage(this.currentPage);
        this.cdr.markForCheck();
      },
      error: (error: { error?: { message?: string } }) => {
        this.isLoading = false;
        this.errorMessage = error?.error?.message || 'Unable to load projects.';
        this.cdr.markForCheck();
      },
    });
  }

  openNewProject(): void {
    this.resetForm();
    this.successMessage = '';
  }

  editProject(project: Project): void {
    this.resetForm();
    this.editingId = project.id;
    this.title = project.title;
    this.category = project.category;
    this.location = project.location;
    this.duration = project.duration;
    this.description = project.description || '';
    this.services = (project.services || []).join(', ');
    this.existingPhotos.push(...(project.photos || []));
    this.errorMessage = '';
    this.successMessage = '';
  }

  onPhotosSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    input.value = '';
    this.errorMessage = '';

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        this.errorMessage = `${file.name} is not an image file.`;
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = `${file.name} is larger than 5 MB.`;
        continue;
      }
      if (this.existingPhotos.length + this.pendingPhotos.length >= 10) {
        this.errorMessage = 'A project can have up to 10 photos.';
        break;
      }

      this.pendingPhotos.push({ file, previewUrl: URL.createObjectURL(file) });
    }
  }

  removeExistingPhoto(index: number): void {
    this.existingPhotos.splice(index, 1);
  }

  removePendingPhoto(index: number): void {
    const [photo] = this.pendingPhotos.splice(index, 1);
    if (photo) URL.revokeObjectURL(photo.previewUrl);
  }

  saveProject(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.title.trim() || !this.category || !this.location.trim() || !this.duration.trim()) {
      this.errorMessage = 'Complete the project title, category, location, and duration.';
      return;
    }
    if (!this.existingPhotos.length && !this.pendingPhotos.length) {
      this.errorMessage = 'Add at least one project photo.';
      return;
    }
    if (this.existingPhotos.length + this.pendingPhotos.length > 10) {
      this.errorMessage = 'A project can have up to 10 photos.';
      return;
    }

    const formData = new FormData();
    formData.append('title', this.title.trim());
    formData.append('category', this.category);
    formData.append('location', this.location.trim());
    formData.append('duration', this.duration.trim());
    formData.append('description', this.description.trim());
    formData.append('services', JSON.stringify(
      this.services.split(',').map((service) => service.trim()).filter(Boolean),
    ));
    formData.append('existingPhotos', JSON.stringify(this.existingPhotos));
    this.pendingPhotos.forEach(({ file }) => formData.append('images', file, file.name));

    this.isSaving = true;
    const request = this.editingId
      ? this.projectService.updateProject(this.editingId, formData)
      : this.projectService.createProject(formData);
    request.subscribe({
      next: (response) => {
        this.isSaving = false;
        if (!response.success) {
          this.errorMessage = response.message || 'Unable to save project.';
          this.cdr.markForCheck();
          return;
        }

        this.successMessage = this.editingId ? 'Project updated.' : 'Project added.';
        if (!this.editingId) {
          this.currentPage = 1;
        }
        this.resetForm();
        this.cdr.markForCheck();
        this.loadProjects();
      },
      error: (error: { error?: { message?: string } }) => {
        this.isSaving = false;
        this.errorMessage = error?.error?.message || 'Unable to save project.';
        this.cdr.markForCheck();
      },
    });
  }

  deleteProject(project: Project): void {
    if (!window.confirm(`Delete "${project.title}"?`)) return;

    this.errorMessage = '';
    this.projectService.deleteProject(project.id).subscribe({
      next: (response) => {
        if (!response.success) {
          this.errorMessage = response.message || 'Unable to delete project.';
          this.cdr.markForCheck();
          return;
        }

        this.successMessage = 'Project deleted.';
        this.changePage(this.currentPage);
        this.cdr.markForCheck();
        this.loadProjects();
      },
      error: (error: { error?: { message?: string } }) => {
        this.errorMessage = error?.error?.message || 'Unable to delete project.';
        this.cdr.markForCheck();
      },
    });
  }

  private resetForm(): void {
    this.clearPendingPhotos();
    this.editingId = null;
    this.title = '';
    this.category = '';
    this.location = '';
    this.duration = '';
    this.description = '';
    this.services = '';
    this.existingPhotos.splice(0);
    this.errorMessage = '';
  }

  private clearPendingPhotos(): void {
    this.pendingPhotos.forEach(({ previewUrl }) => URL.revokeObjectURL(previewUrl));
    this.pendingPhotos.splice(0);
  }
}
