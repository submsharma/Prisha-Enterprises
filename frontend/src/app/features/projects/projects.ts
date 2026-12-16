import { Component, OnInit, inject } from '@angular/core';
import { ProjectService, Project as UploadedProject } from '../../core/services/project.service';

interface Project {
  id: number;
  title: string;
  category: string;
  location: string;
  duration: string;
  description: string;
  image: string;
  services: string[];
  photos?: string[];
}

@Component({
   standalone: true,
  imports: [],
  selector: 'app-projects',
  styleUrl: './projects.scss',
  templateUrl: './projects.html',
})
export class Projects implements OnInit {
  private readonly projectService = inject(ProjectService);

  selectedCategory = 'All';
  uploadedProjects: UploadedProject[] = [];
  selectedProject: Project | null = null;
  selectedPhotoIndex = 0;
  loadError = '';


  readonly projectCategories = [
    'All',
    'Residential',
    'Commercial',
    'Kitchen',
    'Turnkey'
  ];

  readonly projects: Project[] = [

    {
      id: 1,
      title: 'Modern Residential Interior',
      category: 'Residential',
      location: 'Lucknow',
      duration: '45 Days',

      description:
        'A complete residential interior project featuring a contemporary living room, modular kitchen, bedrooms and custom storage solutions.',

      image:
        'assets/images/projects/project-1.jpg',

      services: [
        'Interior Design',
        'Modular Kitchen',
        'Wardrobe',
        'Furniture',
        'Laminates'
      ]
    },

    {
      id: 2,
      title: 'Premium Modular Kitchen',
      category: 'Kitchen',
      location: 'Varanasi',
      duration: '20 Days',

      description:
        'A modern modular kitchen project focused on efficient storage, functional workflow and premium surface finishes.',

      image:
        'assets/images/projects/project-2.jpg',

      services: [
        'Modular Kitchen',
        'Plywood',
        'Laminates',
        'Hardware',
        'Installation'
      ]
    },

    {
      id: 3,
      title: 'Commercial Office Interior',
      category: 'Commercial',
      location: 'Lucknow',
      duration: '60 Days',

      description:
        'A professional office interior designed to create an efficient, comfortable and modern working environment.',

      image:
        'assets/images/projects/project-3.jpg',

      services: [
        'Space Planning',
        'Office Furniture',
        'Partitions',
        'Wall Finishes',
        'Complete Execution'
      ]
    },

    {
      id: 4,
      title: 'Contemporary Bedroom & Wardrobe',
      category: 'Residential',
      location: 'Mughalsarai',
      duration: '25 Days',

      description:
        'A personalized bedroom project combining custom wardrobes, storage solutions and contemporary laminate finishes.',

      image:
        'assets/images/interiors/bedroom.jpg',

      services: [
        'Bedroom Interior',
        'Custom Wardrobe',
        'Storage',
        'Laminates'
      ]
    },

    {
      id: 5,
      title: 'Complete Home Interior',
      category: 'Turnkey',
      location: 'Lucknow',
      duration: '75 Days',

      description:
        'A complete home interior project covering living spaces, bedrooms, kitchen, wardrobes and finishing work.',

      image:
        'assets/images/interiors/turnkey.jpg',

      services: [
        'Design',
        'Plywood',
        'Laminates',
        'Furniture',
        'Interior Execution'
      ]
    },

    {
      id: 6,
      title: 'Modern Living Space',
      category: 'Residential',
      location: 'Varanasi',
      duration: '30 Days',

      description:
        'A modern living space created with carefully selected materials, custom furniture and contemporary finishes.',

      image:
        'assets/images/interiors/living-room.jpg',

      services: [
        'Living Room',
        'Furniture',
        'Wall Finishes',
        'Laminates'
      ]
    }

  ];

  ngOnInit(): void {
    this.projectService.getPublicProjects().subscribe({
      next: (response) => {
        if (response.success) {
          this.uploadedProjects = response.data || [];
        } else {
          this.loadError = response.message || 'Unable to load additional projects.';
        }
      },
      error: (error: { error?: { message?: string } }) => {
        this.loadError = error?.error?.message || 'Unable to load additional projects.';
      },
    });
  }

  get filteredProjects(): Project[] {
    const allProjects = [
      ...this.projects,
      ...this.uploadedProjects.map((project) => ({
        ...project,
        id: -project.id,
        image: project.photos[0] || '',
      })),
    ];

    if (this.selectedCategory === 'All') {
      return allProjects;
    }

    return allProjects.filter(
      project => project.category === this.selectedCategory
    );
  }

  projectPhotos(project: Project): string[] {
    return project.photos?.length ? project.photos : [project.image];
  }

  openProject(project: Project): void {
    this.selectedProject = project;
    this.selectedPhotoIndex = 0;
  }

  closeProject(): void {
    this.selectedProject = null;
  }

  moveProjectPhoto(direction: number): void {
    if (!this.selectedProject) return;
    const photoCount = this.projectPhotos(this.selectedProject).length;
    this.selectedPhotoIndex = (this.selectedPhotoIndex + direction + photoCount) % photoCount;
  }

  get selectedProjectPhoto(): string {
    if (!this.selectedProject) return '';
    return this.projectPhotos(this.selectedProject)[this.selectedPhotoIndex] || '';
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
  }

}
