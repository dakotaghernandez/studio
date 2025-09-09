
"use client";

import type { Property } from "@/lib/types";
import { PropertySearchOutput } from "@/ai/flows/property-search";
import { Building } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { ScrollArea } from "./ui/scroll-area";
import Link from "next/link";

type SearchResultsProps = {
  properties: Property[];
  metadata: PropertySearchOutput;
};

export default function SearchResults({ properties, metadata }: SearchResultsProps) {
  
  if (properties.length === 0) {
    return (
      <div className="mt-6 text-center text-muted-foreground">
        <p>No properties found matching your search for: <span className="font-semibold text-foreground">"{metadata.originalQuery}"</span></p>
        <p className="text-sm">Try a different search or be less specific.</p>
      </div>
    );
  }

  return (
    <div className="mt-6">
       <h3 className="text-lg font-semibold mb-2">
            {properties.length} Results for: <span className="text-primary font-bold">"{metadata.originalQuery}"</span>
       </h3>
       <ScrollArea className="h-72 w-full pr-4">
            <div className="space-y-4">
                {properties.map(property => {
                   if (!property || !property.address) {
                       return null; // Skip rendering if property or address is missing
                   }
                   return (
                       <Link href="/listings" key={property.id} className="block">
                         <div className="flex items-center gap-4 p-2 rounded-md hover:bg-secondary/50 border border-transparent hover:border-border transition-colors">
                            <Avatar className="h-14 w-14 rounded-lg border-2 border-border">
                                <AvatarImage src={property.image_url} alt={property.address.street} />
                                <AvatarFallback><Building /></AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <p className="font-semibold truncate">{property.address.street}</p>
                                <p className="text-sm text-muted-foreground">{property.address.city}, {property.address.state}</p>
                            </div>
                            <div className="text-right">
                                <p className="font-bold text-foreground">{property.current_price.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}</p>
                                <p className="text-sm text-muted-foreground">{property.features.sqft.toLocaleString()} sqft</p>
                            </div>
                        </div>
                       </Link>
                   )
                })}
            </div>
       </ScrollArea>
    </div>
  );
}
