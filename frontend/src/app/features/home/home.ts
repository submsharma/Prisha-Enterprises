import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface BusinessCategory {
  title: string;
  description: string;
  icon: string;
  link: string;
}

interface InteriorService {
  title: string;
  description: string;
  image: string;
}

interface Project {
  title: string;
  location: string;
  category: string;
  image: string;
}

@Component({
  imports: [CommonModule, RouterLink],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home {

  readonly whatsappNumber = '918090309996';

  readonly businessCategories: BusinessCategory[] = [
    {
      title: 'Plywood',
      description: 'Reliable plywood and board solutions for residential and commercial projects.',
      icon: '▰',
      link: '/products'
    },
    {
      title: 'Laminates',
      description: 'Premium decorative surfaces, textures, colours and finishes.',
      icon: '◈',
      link: '/products'
    },
    {
      title: 'Hardware',
      description: 'Quality hardware solutions for furniture and interior applications.',
      icon: '⚙',
      link: '/products'
    },
    {
      title: 'Interior Solutions',
      description: 'Complete interior solutions designed around your space and lifestyle.',
      icon: '⌂',
      link: '/interior-solutions'
    },
    {
      title: 'Contracting',
      description: 'Professional interior execution for residential and commercial projects.',
      icon: '◆',
      link: '/contracting'
    },
    {
      title: 'Distribution',
      description: 'Material supply and distribution for contractors, retailers and projects.',
      icon: '↗',
      link: '/contact'
    }
  ];

  readonly interiorServices: InteriorService[] = [
    {
      title: 'Modular Kitchens',
      description: 'Functional and elegant kitchens designed for modern living.',
      image: 'assets/images/interiors/modular-kitchen.jpg'
    },
    {
      title: 'Wardrobes',
      description: 'Smart storage solutions with premium finishes and hardware.',
      image: 'assets/images/interiors/wardrobe.jpg'
    },
    {
      title: 'Living Rooms',
      description: 'Sophisticated living spaces designed around your personality.',
      image: 'assets/images/interiors/living-room.jpg'
    },
    {
      title: 'Bedrooms',
      description: 'Comfortable, elegant and practical bedroom interiors.',
      image: 'assets/images/interiors/bedroom.jpg'
    },
    {
      title: 'Office Interiors',
      description: 'Professional workspaces designed for productivity and identity.',
      image: 'assets/images/interiors/office.jpg'
    },
    {
      title: 'Turnkey Projects',
      description: 'Complete interior execution from material to final handover.',
      image: 'assets/images/interiors/turnkey.jpg'
    }
  ];

  readonly projects: Project[] = [
    {
      title: 'Residential Interior',
      location: 'Lucknow',
      category: 'Residential',
      image: 'assets/images/projects/project-1.jpg'
    },
    {
      title: 'Premium Modular Kitchen',
      location: 'Varanasi',
      category: 'Kitchen',
      image: 'assets/images/projects/project-2.jpg'
    },
    {
      title: 'Prisha Enterprises Showroom',
      location: 'Mughalsarai',
      category: 'Commercial',
      image: 'assets/images/projects/prisha-showroom.png'
    }
  ];

  openWhatsApp(message: string): void {
    const url =
      `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;

    window.open(url, '_blank', 'noopener,noreferrer');
  }

  requestInteriorConsultation(): void {
    this.openWhatsApp(
      `Hello Prisha Enterprises,

I am interested in your interior services.

Please share more details regarding consultation and project execution.`
    );
  }

  requestProductPrice(): void {
    this.openWhatsApp(
      `Hello Prisha Enterprises,

I am interested in your plywood and laminate products.

Please share the available products, pricing and details.`
    );
  }
}
