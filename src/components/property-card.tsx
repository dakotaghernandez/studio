
"use client"

import Image from "next/image"
import type { Property } from "@/lib/types"
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BedDouble, Bath, SquareGanttChart, Waves, Droplets, CalendarDays, TrendingDown, TrendingUp, AlertTriangle, Send } from "lucide-react"
import AIInsightsDialog from "./ai-insights-dialog"
import SellerOutreachDialog from "./seller-outreach-dialog"
import { differenceInDays, parseISO, format } from 'date-fns';
import PropertyLocationDialog from "./property-location-dialog"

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

  const expiresAt = parseISO(property.expires_at);
  const daysUntilExpiration = differenceInDays(expiresAt, new Date());
  const showExpirationWarning = daysUntilExpiration <= 60 && daysUntilExpiration >= 0;

  return (
    <Card className="relative flex flex-col h-full overflow-hidden bg-secondary/30 border-border/60 hover:border-accent/80 transition-all duration-300 group">
       {showExpirationWarning && (
        <div className="absolute top-4 left-4 bg-yellow-400/10 border border-yellow-400/50 text-yellow-300 px-3 py-1 text-xs font-bold z-10 rounded-full flex items-center gap-2 shadow-lg backdrop-blur-sm">
          <AlertTriangle className="h-4 w-4" />
          <span>Expires in {daysUntilExpiration} days</span>
        </div>
      )}
      <CardHeader className="p-0 relative">
        <Image
          src={property.image_url}
          alt={`Image of ${property.address.street}`}
          width={800}
          height={600}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
          data-ai-hint="house exterior"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
        <PropertyLocationDialog property={property} />
        <div className="absolute bottom-2 right-2 flex gap-2">
          {property.features.waterview && <Badge variant="default" className="bg-accent/80 backdrop-blur-sm text-accent-foreground border-none"><Waves className="h-3 w-3 mr-1" />Waterview</Badge>}
          {property.features.pool_private && <Badge variant="default" className="bg-accent/80 backdrop-blur-sm text-accent-foreground border-none"><Droplets className="h-3 w-3 mr-1" />Pool</Badge>}
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <div className="flex justify-between items-start">
            <p className="text-3xl font-bold text-foreground">{formatCurrency(property.current_price)}</p>
            <div className="text-right">
              {property.previous_price && property.previous_price > property.current_price && (
                  <div className="flex items-center text-sm text-red-400">
                      <TrendingDown className="h-4 w-4 mr-1" />
                      <span className="line-through">{formatCurrency(property.previous_price)}</span>
                  </div>
              )}
              {property.previous_price && property.previous_price < property.current_price && (
                  <div className="flex items-center text-sm text-blue-400">
                      <TrendingUp className="h-4 w-4 mr-1" />
                      <span className="line-through">{formatCurrency(property.previous_price)}</span>
                  </div>
              )}
            </div>
        </div>

        <p className="text-md font-medium text-foreground/90">{property.address.street}</p>
        <p className="text-sm text-muted-foreground">{`${property.address.city}, ${property.address.state} ${property.address.zip}`}</p>
        
        <div className="flex items-center gap-4 text-sm mt-4 text-muted-foreground border-t border-border/60 pt-4">
          <div className="flex items-center gap-1.5">
            <BedDouble className="h-4 w-4 text-accent" />
            <span>{property.features.bedrooms} beds</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="h-4 w-4 text-accent" />
            <span>{property.features.bathrooms} baths</span>
          </div>
          <div className="flex items-center gap-1.5">
            <SquareGanttChart className="h-4 w-4 text-accent" />
            <span>{property.features.sqft.toLocaleString()} sqft</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Listed on {format(parseISO(property.list_date), 'MMM d, yyyy')}</span>
        </div>

      </CardContent>
      <CardFooter className="p-4 pt-0 flex flex-col gap-2">
        {showExpirationWarning && <SellerOutreachDialog property={property} />}
        <AIInsightsDialog property={property} />
      </CardFooter>
    </Card>
  );
}
