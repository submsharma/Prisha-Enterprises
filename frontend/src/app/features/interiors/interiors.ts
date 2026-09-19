import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-interiors',
  styleUrl: './interiors.scss',
  templateUrl: './interiors.html',
})
export class Interiors {
  readonly services = [
    {
      id: 1,
      title: 'Modular Kitchen',
      shortTitle: 'Kitchen',
      description:
        'Modern modular kitchens designed around your space, lifestyle and storage requirements.',
      image: 'assets/images/interiors/modular-kitchen.jpg'
    },
    {
      id: 2,
      title: 'Wardrobe & Storage',
      shortTitle: 'Wardrobes',
      description:
        'Custom wardrobes and storage solutions with practical layouts and premium finishes.',
      image: 'assets/images/interiors/wardrobe.jpg'
    },
    {
      id: 3,
      title: 'Living Room Interiors',
      shortTitle: 'Living Room',
      description:
        'Elegant living spaces combining furniture, wall finishes, lighting and functional design.',
      image: 'assets/images/interiors/living-room.jpg'
    },
    {
      id: 4,
      title: 'Bedroom Interiors',
      shortTitle: 'Bedroom',
      description:
        'Comfortable and personalized bedrooms with wardrobes, furniture and decorative finishes.',
      image: 'assets/images/interiors/bedroom.jpg'
    },
    {
      id: 5,
      title: 'Office Interiors',
      shortTitle: 'Office',
      description:
        'Professional office environments designed for productivity, comfort and brand identity.',
      image: 'assets/images/interiors/office.jpg'
    },
    {
      id: 6,
      title: 'Turnkey Interior Projects',
      shortTitle: 'Turnkey',
      description:
        'Complete interior execution from planning and material selection to final handover.',
      image: 'assets/images/interiors/turnkey.jpg'
    }
  ];
  readonly materialServices = [
    {
      title: 'Plywood Supply',
      description:
        'Plywood solutions for furniture, kitchens, wardrobes and interior construction.'
    },
    {
      title: 'Laminates',
      description:
        'Decorative laminates in contemporary colours, textures and finishes.'
    },
    {
      title: 'Interior Materials',
      description:
        'A practical range of materials for residential and commercial interior projects.'
    },
    {
      title: 'Material Consultation',
      description:
        'Guidance in selecting suitable materials based on design, application and budget.'
    }
  ];
}
