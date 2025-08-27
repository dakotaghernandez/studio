"use client";

import type { Property } from "@/lib/types";
import PropertyCard from "./property-card";
import { Skeleton } from "./ui/skeleton";

type PropertyListProps = {
  properties: Property[];
  loading: boolean;
};

const SkeletonGrid = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
    {Array.from({ length: 6 }).map((_, i) => (
      <div key={i} className="flex flex-col space-y-3">
        <Skeleton className="h-[225px] w-full rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    ))}
  </div>
);

export default function PropertyList({ properties, loading }: PropertyListProps) {
  if (loading) {
    return <SkeletonGrid />;
  }
  
  if (properties.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <h3 className="text-2xl font-semibold">No Properties Found</h3>
        <p className="text-muted-foreground">Try adjusting your search filters.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {properties.map((property) => (
        <PropertyCard key={property.id} property={property} />
      ))}
    </div>
  );
}
