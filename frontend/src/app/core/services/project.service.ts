import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Project {
  id: number;
  title: string;
  category: string;
  location: string;
  duration: string;
  description: string;
  photos: string[];
  services: string[];
  status?: boolean | number;
}

export interface ProjectsResponse {
  success: boolean;
  message: string;
  data: Project[];
}

export interface ProjectResponse {
  success: boolean;
  message: string;
  data: Project | null;
}

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/projects`;

  getPublicProjects(): Observable<ProjectsResponse> {
    return this.http.get<ProjectsResponse>(this.apiUrl);
  }

  getAdminProjects(): Observable<ProjectsResponse> {
    return this.http.get<ProjectsResponse>(`${environment.apiUrl}/admin/projects`);
  }

  createProject(project: FormData): Observable<ProjectResponse> {
    return this.http.post<ProjectResponse>(`${environment.apiUrl}/admin/projects`, project);
  }

  updateProject(id: number, project: FormData): Observable<ProjectResponse> {
    return this.http.put<ProjectResponse>(`${environment.apiUrl}/admin/projects/${id}`, project);
  }

  deleteProject(id: number): Observable<ProjectResponse> {
    return this.http.delete<ProjectResponse>(`${environment.apiUrl}/admin/projects/${id}`);
  }
}
