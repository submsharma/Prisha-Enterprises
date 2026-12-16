import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ProjectService } from '../../core/services/project.service';
import { Projects } from './projects';

describe('Projects', () => {
  let component: Projects;
  let fixture: ComponentFixture<Projects>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Projects],
      providers: [{
        provide: ProjectService,
        useValue: {
          getPublicProjects: () => of({
            success: true,
            message: 'ok',
            data: [{
              id: 21,
              title: 'Uploaded Home',
              category: 'Residential',
              location: 'Lucknow',
              duration: '40 days',
              description: 'A completed home interior.',
              photos: ['photo-one.jpg', 'photo-two.jpg'],
              services: [],
            }],
          }),
        },
      }],
    }).compileComponents();

    fixture = TestBed.createComponent(Projects);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows uploaded projects and lets visitors browse their photos', () => {
    const uploaded = component.filteredProjects.find((project) => project.title === 'Uploaded Home');
    if (!uploaded) throw new Error('Expected the uploaded project to be displayed.');

    component.openProject(uploaded);
    expect(component.selectedProjectPhoto).toBe('photo-one.jpg');
    component.moveProjectPhoto(1);
    expect(component.selectedProjectPhoto).toBe('photo-two.jpg');
  });
});
