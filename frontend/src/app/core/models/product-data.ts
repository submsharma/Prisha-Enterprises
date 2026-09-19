import { Product } from './product.model';

export const PRODUCTS: Product[] = [

  {
    id: 1,
    name: 'Premium Plywood',
    slug: 'premium-plywood',
    category: 'Plywood',
    brand: 'Kridha',
    brandType: 'Distributor',

    description:
      'Quality plywood suitable for furniture, modular kitchens, wardrobes and interior applications.',

    image: 'assets/images/products/plywood.jpg',

    applications: [
      'Furniture',
      'Modular Kitchen',
      'Wardrobe',
      'Interior Work'
    ],

    featured: true
  },

  {
    id: 2,
    name: 'Decorative Laminates',
    slug: 'decorative-laminates',
    category: 'Laminates',
    brand: 'Kridha',
    brandType: 'Distributor',

    description:
      'Decorative laminate surfaces available for contemporary residential and commercial interiors.',

    image: 'assets/images/products/laminate.jpg',

    applications: [
      'Furniture',
      'Kitchen',
      'Wardrobe',
      'Wall Panels'
    ],

    featured: true
  },

  {
    id: 3,
    name: 'Designer Surface Collection',
    slug: 'designer-surface-collection',
    category: 'Laminates',
    brand: 'Kridha',
    brandType: 'Distributor',

    description:
      'Contemporary surface finishes designed to complement modern furniture and interior spaces.',

    image: 'assets/images/products/designer-surface.jpg',

    applications: [
      'Furniture',
      'Wall Panels',
      'Commercial Interiors'
    ],

    featured: true
  },

  {
    id: 4,
    name: 'Interior Hardware',
    slug: 'interior-hardware',
    category: 'Hardware',
    brand: 'Prisha Enterprises',
    brandType: 'Own',

    description:
      'Interior hardware solutions for furniture, kitchens, wardrobes and other interior applications.',

    image: 'assets/images/products/hardware.jpg',

    applications: [
      'Furniture',
      'Kitchen',
      'Wardrobe'
    ],

    featured: false
  },

  {
    id: 5,
    name: 'Furniture Plywood',
    slug: 'furniture-plywood',
    category: 'Plywood',
    brand: 'Kridha',
    brandType: 'Distributor',

    description:
      'Plywood solutions for custom furniture and interior construction requirements.',

    image: 'assets/images/products/plywood.jpg',

    applications: [
      'Furniture',
      'Tables',
      'Cabinets',
      'Interior Work'
    ],

    featured: false
  },

  {
    id: 6,
    name: 'Premium Interior Laminates',
    slug: 'premium-interior-laminates',
    category: 'Laminates',
    brand: 'Kridha',
    brandType: 'Distributor',

    description:
      'Premium decorative surfaces for creating refined furniture and interior finishes.',

    image: 'assets/images/products/laminate.jpg',

    applications: [
      'Furniture',
      'Kitchen',
      'Wardrobe',
      'Office Interiors'
    ],

    featured: false
  }

];