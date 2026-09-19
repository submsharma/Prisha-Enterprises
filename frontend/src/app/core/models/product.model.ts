export interface Product {
  id: number;
  name: string;
  slug: string;
  brand_id?: number | null;
  brand_name?: string;
  brand?: string;
  brandType?: string;
  brand_type?: string;
  category_id?: number | null;
  category: string;
  description: string | null;
  image: string | null;
  is_featured?: boolean | 0 | 1;
  featured?: boolean | 0 | 1;
  status?: boolean | 0 | 1;
  applications?: string[] | string;
  created_at?: string;
  updated_at?: string;
}

export interface ProductPayload {
  name: string;
  slug?: string;
  brand_id: number | null;
  brand_type?: 'Own' | 'Distributor';
  category_id?: number | null;
  category: string;
  description: string;
  image: string | null;
  applications?: string[];
  featured?: boolean;
  is_featured: boolean;
  status: boolean;
}
