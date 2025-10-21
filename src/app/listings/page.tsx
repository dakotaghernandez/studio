"use client"

import * as React from "react"
import { fetchMLSListings, refreshMLSListings, getPropertiesWithPriceDrops, filterByExpirationRange, getExpirationStats } from "@/lib/mls-api"
import { properties as fallbackProperties } from "@/lib/data"
import type { Property } from "@/lib/types"
import { SidebarProvider, Sidebar, SidebarInset } from "@/components/ui/sidebar"
import PropertyFilters from "@/components/property-filters"
import PropertyList from "@/components/property-list"
import MapView from "@/components/map-view"
import Header from "@/components/header"
import { useToast } from "@/hooks/use-toast"
import type { ExpirationFilter } from "@/components/expiration-filter"

export type Filters = {
  zip: string;
  price: [number, number];
  waterview: boolean;
  pool: boolean;
  priceDropsOnly: boolean;
};

const MIN_PRICE = 0;
const MAX_PRICE = 5000000;

export default function ListingsPage() {
  const [properties, setProperties] = React.useState<Property[]>([]);
  const [loading, setLoading] = React.useState(true);
  const { toast } = useToast();
  
  const [filters, setFilters] = React.useState<Filters>({
    zip: "",
    price: [MIN_PRICE, MAX_PRICE],
    waterview: false,
    pool: false,
    priceDropsOnly: false,
  });

  const [expirationFilter, setExpirationFilter] = React.useState<ExpirationFilter>("all");
  const [view, setView] = React.useState<"list" | "map">("list");
  const [filteredProperties, setFilteredProperties] = React.useState<Property[]>([]);

  const fetchProperties = React.useCallback(async (forceRefresh = false) => {
    setLoading(true);
    try {
      const fetchFn = forceRefresh ? refreshMLSListings : fetchMLSListings;
      const mlsProperties = await fetchFn({ status: ['Active'] });
      setProperties(mlsProperties);
      
      if (forceRefresh) {
        toast({
          title: "Data Refreshed",
          description: `Updated ${mlsProperties.length} listings from MLS.`,
        });
      }
    } catch (error) {
      console.error("Failed to fetch MLS data:", error);
      toast({
        variant: "destructive",
        title: "MLS Data Unavailable",
        description: "Using fallback data. Some features may be limited.",
      });
      setProperties(fallbackProperties);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  React.useEffect(() => {
    fetchProperties(false);
  }, [fetchProperties]);

  const expirationCounts = React.useMemo(() => {
    const stats = getExpirationStats(properties);
    return {
      all: stats.total,
      "30days": stats.expiring30Days,
      "60days": filterByExpirationRange(properties, 0, 60).length,
      "90days": filterByExpirationRange(properties, 0, 90).length,
    };
  }, [properties]);

  React.useEffect(() => {
    let filtered = [...properties];

    // Apply expiration filter
    if (expirationFilter !== "all") {
      const daysMap = {
        "30days": 30,
        "60days": 60,
        "90days": 90,
      };
      const days = daysMap[expirationFilter];
      if (days) {
        filtered = filterByExpirationRange(filtered, 0, days);
      }
    }

    // Apply price drops filter
    if (filters.priceDropsOnly) {
      filtered = getPropertiesWithPriceDrops(filtered);
    }

    // Apply other filters
    const [minPrice, maxPrice] = filters.price;
    filtered = filtered.filter(property => {
      return (
        (filters.zip === "" || property.address.zip.includes(filters.zip)) &&
        (property.current_price >= minPrice && property.current_price <= maxPrice) &&
        (!filters.waterview || property.features.waterview === filters.waterview) &&
        (!filters.pool || property.features.pool_private === filters.pool)
      );
    });

    setFilteredProperties(filtered);
  }, [filters, properties, expirationFilter]);
  
  const handleExportCSV = () => {
    const headers = [
      "id", "source_website", "source_type", "mls_vls_number", "current_price", 
      "previous_price", "address_street", "address_city", "address_state", "address_zip",
      "features_bedrooms", "features_bathrooms", "features_sqft", "features_waterview", "features_pool_private",
      "list_date", "sold_date", "agent_name", "agent_brokerage", "property_facts_year_built",
      "property_facts_lot_size", "property_facts_taxes", "geo_latitude", "geo_longitude",
      "description", "status", "expires_at", "days_until_expiration", "image_url"
    ];

    const rows = filteredProperties.map(p => {
      const expiresAt = new Date(p.expires_at);
      const now = new Date();
      const daysUntilExp = Math.ceil((expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      return [
        p.id, p.source_website, p.source_type, p.mls_vls_number, p.current_price,
        p.previous_price || '', p.address.street, p.address.city, p.address.state, p.address.zip,
        p.features.bedrooms, p.features.bathrooms, p.features.sqft, p.features.waterview, p.features.pool_private,
        p.list_date, p.sold_date || '', p.agent.name, p.agent.brokerage, p.property_facts.year_built,
        p.property_facts.lot_size, p.property_facts.taxes, p.geo.latitude, p.geo.longitude,
        `"${p.description.replace(/"/g, '""')}"`, p.status, p.expires_at, daysUntilExp, p.image_url
      ].join(',');
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    const timestamp = new Date().toISOString().split('T')[0];
    link.setAttribute("download", `second_chance_listings_${timestamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export Complete",
      description: `Exported ${filteredProperties.length} properties to CSV.`,
    });
  };

  const handleRefresh = async () => {
    await fetchProperties(true);
  };

  return (
    <SidebarProvider>
      <Sidebar variant="sidebar" collapsible="icon" className="border-r border-border/20 text-card-foreground">
        <PropertyFilters 
          filters={filters} 
          onFilterChange={setFilters} 
          minPrice={MIN_PRICE} 
          maxPrice={MAX_PRICE}
          expirationFilter={expirationFilter}
          onExpirationFilterChange={setExpirationFilter}
          expirationCounts={expirationCounts}
        />
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-screen">
          <Header
            currentView={view}
            onViewChange={setView}
            onExport={handleExportCSV}
            onRefresh={handleRefresh}
            propertyCount={filteredProperties.length}
          />
          <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-background">
            {view === 'list' ? (
              <PropertyList properties={filteredProperties} loading={loading} />
            ) : (
              <MapView properties={filteredProperties} />
            )}
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
