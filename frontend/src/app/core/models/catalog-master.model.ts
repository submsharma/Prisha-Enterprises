export interface CategoryMaster {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  status: boolean | 0 | 1;
}

export interface CategoryMasterPayload {
  name: string;
  description: string;
  image: string | null;
  status: boolean;
}

export interface BrandMaster {
  id: number;
  name: string;
  active_product_count?: number | string;
  categories?: string;
}

export interface CatalogMasterResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
