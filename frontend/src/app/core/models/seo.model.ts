export interface SeoPageDefinition {
  key: string;
  label: string;
  title: string;
  description: string;
}

export interface SeoSetting {
  page_key: string;
  meta_title: string;
  meta_description: string;
  keywords: string;
  updated_at?: string;
}

export interface SeoSettingsResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const SEO_PAGES: SeoPageDefinition[] = [
  {
    key: 'home',
    label: 'Home',
    title: 'Prisha Enterprises | Plywood, Laminates & Interiors',
    description:
      'Explore plywood, laminates, hardware, and interior solutions from Prisha Enterprises for residential and commercial spaces.',
  },
  {
    key: 'about',
    label: 'About',
    title: 'About Prisha Enterprises | Building Materials & Interiors',
    description:
      'Learn about Prisha Enterprises and our range of building materials, interior products, and complete interior solutions.',
  },
  {
    key: 'products',
    label: 'Products',
    title: 'Plywood, Laminates & Interior Products | Prisha Enterprises',
    description:
      'Browse plywood, laminates, hardware, and interior products for residential and commercial projects.',
  },
  {
    key: 'brands',
    label: 'Brands',
    title: 'Brands | Prisha Enterprises',
    description:
      'Discover building material and interior product brands available through Prisha Enterprises.',
  },
  {
    key: 'interior-solutions',
    label: 'Interior Solutions',
    title: 'Interior Design & Home Solutions | Prisha Enterprises',
    description:
      'Explore kitchen, wardrobe, bedroom, living room, and complete interior solutions from Prisha Enterprises.',
  },
  {
    key: 'contracting',
    label: 'Contracting',
    title: 'Interior Contracting & Turnkey Projects | Prisha Enterprises',
    description:
      'Explore interior contracting and turnkey project services from Prisha Enterprises.',
  },
  {
    key: 'projects',
    label: 'Projects',
    title: 'Interior Projects & Portfolio | Prisha Enterprises',
    description:
      'View completed interior design, renovation, and turnkey projects by Prisha Enterprises.',
  },
  {
    key: 'contact',
    label: 'Contact',
    title: 'Contact Prisha Enterprises | Product & Interior Enquiries',
    description:
      'Contact Prisha Enterprises for product enquiries, interior planning, and project consultation.',
  },
];
