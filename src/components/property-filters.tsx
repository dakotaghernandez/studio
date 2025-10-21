"use client";

import Link from "next/link";
import type { Filters } from "@/app/listings/page";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton
} from "@/components/ui/sidebar";
import { Building2, DollarSign, MapPin, Waves, Droplets, LayoutDashboard, List, User, LifeBuoy, TrendingDown } from "lucide-react";
import ExpirationFilterComponent, { ExpirationFilter } from "./expiration-filter";

type PropertyFiltersProps = {
  filters: Filters;
  onFilterChange: React.Dispatch<React.SetStateAction<Filters>>;
  minPrice: number;
  maxPrice: number;
  expirationFilter: ExpirationFilter;
  onExpirationFilterChange: (value: ExpirationFilter) => void;
  expirationCounts?: {
    all: number;
    "30days": number;
    "60days": number;
    "90days": number;
  };
};

export default function PropertyFilters({
  filters,
  onFilterChange,
  minPrice,
  maxPrice,
  expirationFilter,
  onExpirationFilterChange,
  expirationCounts,
}: PropertyFiltersProps) {
  const handlePriceChange = (value: number[]) => {
    onFilterChange((prev) => ({ ...prev, price: [value[0], value[1]] }));
  };

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `$${Math.round(value / 1000)}k`;
    }
    return `$${value}`;
  };

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
          <Building2 className="h-8 w-8 text-primary" />
          <h2 className="text-xl font-semibold">Second Chance</h2>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-0">
        <SidebarMenu>
            <SidebarMenuItem>
                <Link href="/dashboard">
                    <SidebarMenuButton tooltip="Dashboard">
                        <LayoutDashboard />
                        Dashboard
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <Link href="/listings">
                    <SidebarMenuButton tooltip="Listings" isActive={true}>
                        <List />
                        Listings
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <Link href="/account">
                    <SidebarMenuButton tooltip="Account">
                        <User />
                        Account
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <Link href="/help">
                    <SidebarMenuButton tooltip="Help">
                        <LifeBuoy />
                        Help
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
        </SidebarMenu>
        <SidebarGroup>
          <div className="space-y-6 p-2">
            <h3 className="font-semibold px-2">Filters</h3>
            
            {/* Expiration Filter */}
            <ExpirationFilterComponent 
              value={expirationFilter} 
              onChange={onExpirationFilterChange}
              counts={expirationCounts}
            />
            
            {/* Zip Code Filter */}
            <div>
              <Label htmlFor="zip" className="flex items-center gap-2 mb-2 text-sm font-medium">
                <MapPin className="h-4 w-4" />
                Zip Code
              </Label>
              <Input
                id="zip"
                placeholder="e.g. 33139"
                value={filters.zip}
                onChange={(e) => onFilterChange(prev => ({ ...prev, zip: e.target.value }))}
                className="bg-sidebar-accent border-sidebar-border focus:ring-ring"
              />
            </div>

            {/* Price Range Filter */}
            <div>
              <Label className="flex items-center gap-2 mb-2 text-sm font-medium">
                <DollarSign className="h-4 w-4" />
                Price Range
              </Label>
              <Slider
                min={minPrice}
                max={maxPrice}
                step={50000}
                value={filters.price}
                onValueChange={handlePriceChange}
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-2">
                <span>{formatCurrency(filters.price[0])}</span>
                <span>{formatCurrency(filters.price[1])}</span>
              </div>
            </div>

            {/* Feature Filters */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="waterview" className="flex items-center gap-2 font-medium">
                   <Waves className="h-4 w-4" />
                  Waterview
                </Label>
                <Switch
                  id="waterview"
                  checked={filters.waterview}
                  onCheckedChange={(checked) => onFilterChange(prev => ({ ...prev, waterview: checked }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="pool" className="flex items-center gap-2 font-medium">
                  <Droplets className="h-4 w-4" />
                  Pool
                </Label>
                <Switch
                  id="pool"
                  checked={filters.pool}
                  onCheckedChange={(checked) => onFilterChange(prev => ({ ...prev, pool: checked }))}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="pricedrops" className="flex items-center gap-2 font-medium">
                  <TrendingDown className="h-4 w-4" />
                  Price Drops Only
                </Label>
                <Switch
                  id="pricedrops"
                  checked={filters.priceDropsOnly}
                  onCheckedChange={(checked) => onFilterChange(prev => ({ ...prev, priceDropsOnly: checked }))}
                />
              </div>
            </div>
          </div>
        </SidebarGroup>
      </SidebarContent>
    </>
  );
}
