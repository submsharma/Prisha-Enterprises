import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgZone } from '@angular/core';
import { Subject } from 'rxjs';
import { vi } from 'vitest';
import { Project, ProjectService, ProjectsResponse } from '../../core/services/project.service';
import { AdminProjects } from './projects';

describe('AdminProjects', () => {
  let fixture: ComponentFixture<AdminProjects>;
  let project: Project;
  let projectsResponse: Subject<ProjectsResponse>;

  beforeEach(async () => {
    project = {
      id: 1,
      title: 'Showroom renovation',
      category: 'Commercial',
      location: 'Lucknow',
      duration: '30 days',
      description: '',
      photos: [],
      services: [],
    };
    projectsResponse = new Subject<ProjectsResponse>();

    await TestBed.configureTestingModule({
      imports: [AdminProjects],
      providers: [
        {
          provide: ProjectService,
          useValue: {
            getAdminProjects: vi.fn(() => projectsResponse.asObservable()),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminProjects);
  });

  it('renders the project list after an API response outside Angular', async () => {
    fixture.detectChanges();
    TestBed.inject(NgZone).runOutsideAngular(() => {
      projectsResponse.next({
        success: true,
        message: 'Projects fetched',
        data: [project],
      });
    });
    await fixture.whenStable();

    const projectTitle = fixture.nativeElement.querySelector('.project-card h4');
    expect(projectTitle.textContent).toContain(project.title);
  });
});
