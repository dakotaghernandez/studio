import type { Property } from './types';

// SimplyRETS Sandbox Credentials (free test data)
const SIMPLY_RETS_BASE_URL = 'https://api.simplyrets.com';
const SIMPLY_RETS_USERNAME = 'simplyrets';
const SIMPLY_RETS_PASSWORD = 'simplyrets';

// Cache configuration
const CACHE_KEY = 'mls_listings_cache';
const CACHE_TIMESTAMP_KEY = 'mls_listings_cache_timestamp';
const CACHE_DURATION = 1000 * 60 * 30; // 30 minutes
const PRICE_HISTORY_KEY = 'mls_price_history';

interface SimplyRETSProperty {
  mlsId: number;
  listPrice: number;
  listDate: string;
  address: {
    full: string;
    streetNumber: string;
    streetName: string;
    city: string;
    state: string;
    postalCode: string;
  };
  property: {
    bedrooms: number;
    bathsFull: number;
    bathsHalf: number;
    area: number;
    yearBuilt: number;
    lotSize?: number | string;
    pool?: string;
    stories?: number;
    type: string;
  };
  geo: {
    lat: number;
    lng: number;
  };
  tax?: {
    annualAmount: number;
  };
  remarks?: string;
  photos?: string[];
  agent?: {
    firstName: string;
    lastName: string;
    contact?: {
      office: string;
    };
  };
  office?: {
    name: string;
  };
  mls: {
    status: string;
    statusText: string;
    daysOnMarket?: number;
  };
  privateRemarks?: string;
  showingInstructions?: string;
}

interface SimplyRETSParams {
  limit?: number;
  offset?: number;
  cities?: string[];
  status?: string[];
  minprice?: number;
  maxprice?: number;
  type?: string[];
}

interface PriceHistory {
  [propertyId: string]: {
    previousPrice: number;
    currentPrice: number;
    lastChecked: string;
    priceDropDetected: boolean;
  };
}

interface CacheData {
  properties: Property[];
  timestamp: number;
}

/**
 * Get cached data from localStorage
 */
function getCachedData(): Property[] | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    const timestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY);
    
    if (!cached || !timestamp) return null;
    
    const cacheAge = Date.now() - parseInt(timestamp);
    
    // Return null if cache is expired
    if (cacheAge > CACHE_DURATION) {
      localStorage.removeItem(CACHE_KEY);
      localStorage.removeItem(CACHE_TIMESTAMP_KEY);
      return null;
    }
    
    return JSON.parse(cached);
  } catch (error) {
    console.error('Error reading cache:', error);
    return null;
  }
}

/**
 * Save data to cache
 */
function setCachedData(properties: Property[]): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(properties));
    localStorage.setItem(CACHE_TIMESTAMP_KEY, Date.now().toString());
  } catch (error) {
    console.error('Error writing cache:', error);
  }
}

/**
 * Clear the cache
 */
export function clearCache(): void {
  if (typeof window === 'undefined') return;
  
  localStorage.removeItem(CACHE_KEY);
  localStorage.removeItem(CACHE_TIMESTAMP_KEY);
}

/**
 * Get cache age in minutes
 */
export function getCacheAge(): number | null {
  if (typeof window === 'undefined') return null;
  
  const timestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY);
  if (!timestamp) return null;
  
  const ageMs = Date.now() - parseInt(timestamp);
  return Math.floor(ageMs / (1000 * 60));
}

/**
 * Check if cache is valid
 */
export function isCacheValid(): boolean {
  const age = getCacheAge();
  if (age === null) return false;
  return age < (CACHE_DURATION / (1000 * 60));
}

/**
 * Get price history for tracking price changes
 */
function getPriceHistory(): PriceHistory {
  if (typeof window === 'undefined') return {};
  
  try {
    const history = localStorage.getItem(PRICE_HISTORY_KEY);
    return history ? JSON.parse(history) : {};
  } catch (error) {
    console.error('Error reading price history:', error);
    return {};
  }
}

/**
 * Update price history and detect changes
 */
function updatePriceHistory(properties: Property[]): void {
  if (typeof window === 'undefined') return;
  
  try {
    const history = getPriceHistory();
    const now = new Date().toISOString();
    
    properties.forEach(property => {
      const existingHistory = history[property.id];
      
      if (!existingHistory) {
        // New property - initialize history
        history[property.id] = {
          previousPrice: property.current_price,
          currentPrice: property.current_price,
          lastChecked: now,
          priceDropDetected: false,
        };
      } else {
        // Existing property - check for price change
        if (existingHistory.currentPrice !== property.current_price) {
          history[property.id] = {
            previousPrice: existingHistory.currentPrice,
            currentPrice: property.current_price,
            lastChecked: now,
            priceDropDetected: property.current_price < existingHistory.currentPrice,
          };
        } else {
          // Just update the last checked time
          history[property.id].lastChecked = now;
        }
      }
    });
    
    localStorage.setItem(PRICE_HISTORY_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Error updating price history:', error);
  }
}

/**
 * Get properties with detected price drops
 */
export function getPropertiesWithPriceDrops(properties: Property[]): Property[] {
  const history = getPriceHistory();
  
  return properties.filter(property => {
    const priceHistory = history[property.id];
    return priceHistory?.priceDropDetected === true;
  }).map(property => {
    const priceHistory = history[property.id];
    return {
      ...property,
      previous_price: priceHistory?.previousPrice || null,
    };
  });
}

/**
 * Fetches properties from SimplyRETS API with caching
 */
export async function fetchMLSListings(
  params: SimplyRETSParams = {},
  useCache: boolean = true
): Promise<Property[]> {
  // Try to use cache first
  if (useCache) {
    const cached = getCachedData();
    if (cached) {
      console.log('Using cached MLS data');
      return cached;
    }
  }
  
  try {
    const queryParams = new URLSearchParams();
    
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.offset) queryParams.append('offset', params.offset.toString());
    if (params.cities) queryParams.append('cities', params.cities.join(','));
    if (params.status) queryParams.append('status', params.status.join(','));
    if (params.minprice) queryParams.append('minprice', params.minprice.toString());
    if (params.maxprice) queryParams.append('maxprice', params.maxprice.toString());
    if (params.type) queryParams.append('type', params.type.join(','));

    const url = `${SIMPLY_RETS_BASE_URL}/properties?${queryParams.toString()}`;
    
    console.log('Fetching fresh MLS data from API...');
    
    const response = await fetch(url, {
      headers: {
        'Authorization': `Basic ${btoa(`${SIMPLY_RETS_USERNAME}:${SIMPLY_RETS_PASSWORD}`)}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error(`SimplyRETS API error: ${response.status} ${response.statusText}`);
    }

    const data: SimplyRETSProperty[] = await response.json();
    const properties = transformSimplyRETSData(data);
    
    // Update price history to detect changes
    updatePriceHistory(properties);
    
    // Cache the results
    setCachedData(properties);
    
    return properties;
  } catch (error) {
    console.error('Error fetching MLS listings:', error);
    
    // Try to return cached data even if expired
    const cached = getCachedData();
    if (cached) {
      console.warn('API failed, using expired cache');
      return cached;
    }
    
    throw error;
  }
}

/**
 * Force refresh - bypass cache
 */
export async function refreshMLSListings(params: SimplyRETSParams = {}): Promise<Property[]> {
  clearCache();
  return fetchMLSListings(params, false);
}

/**
 * Fetches properties from specific cities (Central Florida focus)
 */
export async function fetchCentralFloridaListings(useCache: boolean = true): Promise<Property[]> {
  return fetchMLSListings({
    limit: 50,
    status: ['Active'],
  }, useCache);
}

/**
 * Transforms SimplyRETS data to our Property format
 */
function transformSimplyRETSData(mlsData: SimplyRETSProperty[]): Property[] {
  const history = getPriceHistory();
  
  return mlsData.map(listing => {
    const listDate = new Date(listing.listDate);
    const expiresAt = new Date(listDate);
    expiresAt.setMonth(expiresAt.getMonth() + 6); // Standard 6-month listing

    const propertyId = listing.mlsId.toString();
    const priceHistory = history[propertyId];

    // Parse lot size - handle both number and string formats
    const parseLotSize = (lotSize: any): number => {
      if (typeof lotSize === 'number') return lotSize;
      if (typeof lotSize === 'string') {
        // Try to extract numbers from strings like "76X 125"
        const numbers = lotSize.match(/\d+/g);
        if (numbers && numbers.length >= 2) {
          // Multiply dimensions (76 * 125)
          return parseInt(numbers[0]) * parseInt(numbers[1]);
        }
        if (numbers && numbers.length === 1) {
          return parseInt(numbers[0]);
        }
      }
      return 5000; // Default fallback
    };

    return {
      id: propertyId,
      source_website: 'simplyrets.com',
      source_type: 'mls',
      mls_vls_number: `SIM${listing.mlsId}`,
      current_price: listing.listPrice,
      previous_price: priceHistory?.previousPrice !== listing.listPrice 
        ? priceHistory?.previousPrice || null 
        : null,
      address: {
        street: `${listing.address.streetNumber} ${listing.address.streetName}`,
        city: listing.address.city,
        state: listing.address.state,
        zip: listing.address.postalCode,
      },
      features: {
        bedrooms: listing.property.bedrooms,
        bathrooms: listing.property.bathsFull + (listing.property.bathsHalf * 0.5),
        sqft: listing.property.area,
        waterview: checkForWaterview(listing.remarks),
        pool_private: listing.property.pool === 'Private' || listing.property.pool === 'Yes',
      },
      list_date: listing.listDate,
      sold_date: null,
      agent: {
        name: listing.agent 
          ? `${listing.agent.firstName} ${listing.agent.lastName}`.trim()
          : 'Unknown Agent',
        brokerage: listing.office?.name || listing.agent?.contact?.office || 'Unknown Brokerage',
      },
      property_facts: {
        year_built: listing.property.yearBuilt,
        lot_size: parseLotSize(listing.property.lotSize), // Parse lot size properly
        taxes: listing.tax?.annualAmount || 0,
      },
      geo: {
        latitude: listing.geo.lat,
        longitude: listing.geo.lng,
      },
      description: listing.remarks || 'No description available.',
      status: normalizeStatus(listing.mls.status),
      expires_at: expiresAt.toISOString(),
      image_url: listing.photos?.[0] || `https://picsum.photos/seed/${listing.mlsId}/800/600`,
    };
  });
}

/**
 * Check if property has waterview based on remarks
 */
function checkForWaterview(remarks?: string): boolean {
  if (!remarks) return false;
  const waterKeywords = ['water', 'lake', 'river', 'ocean', 'bay', 'waterfront', 'canal'];
  const lowerRemarks = remarks.toLowerCase();
  return waterKeywords.some(keyword => lowerRemarks.includes(keyword));
}

/**
 * Normalize MLS status to our format
 */
function normalizeStatus(status: string): 'active' | 'sold' | 'pending' {
  const statusLower = status.toLowerCase();
  if (statusLower.includes('active')) return 'active';
  if (statusLower.includes('sold')) return 'sold';
  if (statusLower.includes('pending')) return 'pending';
  return 'active';
}

/**
 * Calculate days until expiration
 */
export function getDaysUntilExpiration(expiresAt: string): number {
  const now = new Date();
  const expiration = new Date(expiresAt);
  const diffTime = expiration.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * Filter properties expiring within specified days
 */
export function filterExpiringListings(properties: Property[], daysThreshold = 60): Property[] {
  return properties.filter(property => {
    const daysUntilExp = getDaysUntilExpiration(property.expires_at);
    return daysUntilExp <= daysThreshold && daysUntilExp >= 0 && property.status === 'active';
  });
}

/**
 * Filter properties by expiration date range
 */
export function filterByExpirationRange(
  properties: Property[], 
  minDays: number, 
  maxDays: number
): Property[] {
  return properties.filter(property => {
    const daysUntilExp = getDaysUntilExpiration(property.expires_at);
    return daysUntilExp >= minDays && daysUntilExp <= maxDays && property.status === 'active';
  });
}

/**
 * Get statistics about expiring listings
 */
export function getExpirationStats(properties: Property[]) {
  const activeProperties = properties.filter(p => p.status === 'active');
  
  return {
    total: activeProperties.length,
    expiring30Days: filterByExpirationRange(activeProperties, 0, 30).length,
    expiring60Days: filterByExpirationRange(activeProperties, 31, 60).length,
    expiring90Days: filterByExpirationRange(activeProperties, 61, 90).length,
    withPriceDrops: getPropertiesWithPriceDrops(activeProperties).length,
  };
}
