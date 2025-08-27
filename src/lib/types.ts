export interface Property {
  id: string;
  source_website: string;
  source_type: 'mls' | 'builder';
  mls_vls_number: string;
  current_price: number;
  previous_price: number | null;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  features: {
    bedrooms: number;
    bathrooms: number;
    sqft: number;
    waterview: boolean;
    pool_private: boolean;
  };
  list_date: string;
  sold_date: string | null;
  agent: {
    name: string;
    brokerage: string;
  };
  property_facts: {
    year_built: number;
    lot_size: number;
    taxes: number;
  };
  geo: {
    latitude: number;
    longitude: number;
  };
  description: string;
  status: 'active' | 'sold' | 'pending';
  expires_at: string;
  image_url: string;
}
