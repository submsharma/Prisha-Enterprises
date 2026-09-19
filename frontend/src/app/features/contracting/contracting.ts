import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-contracting',
  styleUrl: './contracting.scss',
  templateUrl: './contracting.html',
})
export class Contracting {
  readonly projects = [
    {
      id: 1,
      title: 'Residential Interior',
      category: 'Residential',
      location: 'Lucknow',
      image: 'assets/images/projects/project-1.jpg',
    },
    {
      id: 2,
      title: 'Premium Modular Kitchen',
      category: 'Kitchen',
      location: 'Varanasi',
      image: 'assets/images/projects/project-2.jpg',
    },
    {
      id: 3,
      title: 'Commercial Interior',
      category: 'Commercial',
      location: 'Lucknow',
      image: 'assets/images/projects/project-3.jpg',
    },
  ];
}
