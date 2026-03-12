export interface Creator {
  name: string;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  image: string;
  price?: number;
  rating?: number;
  affiliateLink: string;
  category?: string;
  myReview?: string;
}

export interface Stack {
  id: string;
  name: string;
  slug: string;
  description: string;
  lastUpdated: string;
  type: 'personal' | 'curated';
  creator?: Creator;
  products: Product[];
  coverImage?: string;
  count?: number;
}
