"use client"

import Image from "next/image"
import type { Property } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BedDouble, Bath, SquareGanttChart, Waves, Droplets } from "lucide-react"
import AIInsightsDialog from "./ai-insights-dialog"

type PropertyCardProps = {
  property: Property;
};

export default function PropertyCard({ property }: PropertyCardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <Card className="flex flex-col h-full overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="p-0 relative">
        <Image
          src={property.image_url}
          alt={`Image of ${property.address.street}`}
          width={800}
          height={600}
          className="w-full h-48 object-cover"
          data-ai-hint="house exterior"
        />
        <div className="absolute top-2 right-2 flex gap-2">
          {property.features.waterview && <Badge variant="default" className="bg-accent text-accent-foreground"><Waves className="h-3 w-3 mr-1" />Waterview</Badge>}
          {property.features.pool_private && <Badge variant="default" className="bg-accent text-accent-foreground"><Droplets className="h-3 w-3 mr-1" />Pool</Badge>}
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <p className="text-2xl font-bold text-primary">{formatCurrency(property.current_price)}</p>
        <p className="text-md font-medium text-foreground">{property.address.street}</p>
        <p className="text-sm text-muted-foreground">{`${property.address.city}, ${property.address.state} ${property.address.zip}`}</p>
        
        <div className="flex items-center gap-4 text-sm mt-3 text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <BedDouble className="h-4 w-4 text-primary" />
            <span>{property.features.bedrooms} beds</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="h-4 w-4 text-primary" />
            <span>{property.features.bathrooms} baths</span>
          </div>
          <div className="flex items-center gap-1.5">
            <SquareGanttChart className="h-4 w-4 text-primary" />
            <span>{property.features.sqft.toLocaleString()} sqft</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <AIInsightsDialog property={property} />
      </CardFooter>
    </Card>
  );
}
