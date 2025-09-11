
"use client"

import * as React from "react"
import { properties as allProperties } from "@/lib/data"
import type { Property } from "@/lib/types"
import { SidebarProvider, Sidebar, SidebarInset } from "@/components/ui/sidebar"
import PropertyFilters from "@/components/property-filters"
import PropertyList from "@/components/property-list"
import MapView from "@/components/map-view"
import Header from "@/components/header"

export type Filters = {
  zip: string;
  price: [number, number];
  waterview: boolean;
  pool: boolean;
};

const MIN_PRICE = 0;
const MAX_PRICE = 5000000;

export default function ListingsPage() {
  const [properties, setProperties] = React.useState<Property[]>([]);
  const [filters, setFilters] = React.useState<Filters>({
    zip: "",
    price: [MIN_PRICE, MAX_PRICE],
    waterview: false,
    pool: false,
  });

  const [view, setView] = React.useState<"list" | "map">("list");
  const [filteredProperties, setFilteredProperties] = React.useState<Property[]>([]);

  React.useEffect(() => {
    // Simulate fetching data from an API
    const fetchProperties = () => {
        const processedProperties = allProperties.map(p => {
            if (p.expires_at.includes('new Date()')) {
            // This is a dynamic date, so we need to evaluate it.
            // WARNING: In a real app, never use eval(). This is for demo purposes.
            // Instead, the API should return a fixed ISO string.
            try {
                const dynamicDate = new Function(`return ${p.expires_at.replace(/'/g, '"')}`)();
                return { ...p, expires_at: dynamicDate.toISOString() };
            } catch(e) {
                console.error("Error evaluating date string", e);
                // Fallback if eval fails
                return { ...p, expires_at: new Date().toISOString() };
            }
            }
            return p;
        });
        setProperties(processedProperties);
        setFilteredProperties(processedProperties); // Initially show all properties
    };
    fetchProperties();
  }, []);

  React.useEffect(() => {
    const filtered = properties.filter(property => {
    const [minPrice, maxPrice] = filters.price;
    return (
        (filters.zip === "" || property.address.zip.includes(filters.zip)) &&
        (property.current_price >= minPrice && property.current_price <= maxPrice) &&
        (!filters.waterview || property.features.waterview === filters.waterview) &&
        (!filters.pool || property.features.pool_private === filters.pool)
    );
    });
    setFilteredProperties(filtered);
  }, [filters, properties]);
  
  const handleExportCSV = () => {
    const headers = [
      "id", "source_website", "source_type", "mls_vls_number", "current_price", 
      "previous_price", "address_street", "address_city", "address_state", "address_zip",
      "features_bedrooms", "features_bathrooms", "features_sqft", "features_waterview", "features_pool_private",
      "list_date", "sold_date", "agent_name", "agent_brokerage", "property_facts_year_built",
      "property_facts_lot_size", "property_facts_taxes", "geo_latitude", "geo_longitude",
      "description", "status", "expires_at", "image_url"
    ];

    const rows = filteredProperties.map(p => [
      p.id, p.source_website, p.source_type, p.mls_vls_number, p.current_price,
      p.previous_price, p.address.street, p.address.city, p.address.state, p.address.zip,
      p.features.bedrooms, p.features.bathrooms, p.features.sqft, p.features.waterview, p.features.pool_private,
      p.list_date, p.sold_date, p.agent.name, p.agent.brokerage, p.property_facts.year_built,
      p.property_facts.lot_size, p.property_facts.taxes, p.geo.latitude, p.geo.longitude,
      `"${p.description.replace(/"/g, '""')}"`, p.status, p.expires_at, p.image_url
    ].join(','));

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "second_chance_listings.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <SidebarProvider>
      <Sidebar variant="sidebar" collapsible="icon" className="border-r border-border/20 text-card-foreground">
        <PropertyFilters filters={filters} onFilterChange={setFilters} minPrice={MIN_PRICE} maxPrice={MAX_PRICE} />
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-screen">
          <Header
            currentView={view}
            onViewChange={setView}
            onExport={handleExportCSV}
            propertyCount={filteredProperties.length}
          />
          <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-background">
            {view === 'list' ? (
              <PropertyList properties={filteredProperties} loading={properties.length === 0} />
            ) : (
              <MapView properties={filteredProperties} />
            )}
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
