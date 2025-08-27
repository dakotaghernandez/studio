"use client";

import type { Property } from "@/lib/types";
import { MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

type MapViewProps = {
  properties: Property[];
};

export default function MapView({ properties }: MapViewProps) {
  // Simple hashing function to get a somewhat stable position
  const getPosition = (id: string, dimension: 'x' | 'y') => {
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
        const char = id.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    const a = dimension === 'x' ? 16807 : 48271;
    const m = 2147483647;
    const result = (a * (hash & 0x7fffffff)) % m;
    return (result / m) * 90 + 5; // Position between 5% and 95%
  };

  return (
    <Card className="h-full w-full">
      <CardContent className="p-2 h-full w-full">
        <div className="relative h-full w-full bg-muted rounded-lg overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:24px_24px]"></div>
            {properties.map((property) => (
                <div
                    key={property.id}
                    className="absolute -translate-x-1/2 -translate-y-full"
                    style={{ left: `${getPosition(property.id, 'x')}%`, top: `${getPosition(property.id, 'y')}%` }}
                >
                    <MapPin className="h-6 w-6 text-primary fill-primary/30" />
                </div>
            ))}
        </div>
      </CardContent>
    </Card>
  );
}
