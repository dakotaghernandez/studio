"use client";

import { useState } from "react";
import type { Property } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getPropertyInsights, PropertyInsightsOutput } from '@/ai/flows/property-insights';
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Bot, TrendingDown, Building, CheckCircle, DollarSign } from "lucide-react";
import { Skeleton } from "./ui/skeleton";

type AIInsightsDialogProps = {
  property: Property;
};

const iconMap: Record<string, React.ElementType> = {
    TrendingDown,
    Building,
    CheckCircle,
    DollarSign,
    Sparkles,
};

const LoadingSkeleton = () => (
    <div className="space-y-4 mt-4">
        <div className="flex items-center gap-4">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-5 w-4/5" />
        </div>
        <div className="flex items-center gap-4">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-5 w-3/4" />
        </div>
        <div className="flex items-center gap-4">
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-5 w-4/5" />
        </div>
    </div>
);

// Helper function to parse lot size
function parseLotSize(lotSize: any): number {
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
}

export default function AIInsightsDialog({ property }: AIInsightsDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [insights, setInsights] = useState<PropertyInsightsOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleFetchInsights = async () => {
    if (insights) return; // Don't re-fetch if we already have insights

    setLoading(true);
    try {
      const result = await getPropertyInsights({
        propertyDescription: property.description,
        propertyFeatures: `Bedrooms: ${property.features.bedrooms}, Bathrooms: ${property.features.bathrooms}, Sqft: ${property.features.sqft}, Waterview: ${property.features.waterview}, Pool: ${property.features.pool_private}`,
        currentPrice: property.current_price,
        previousPrice: property.previous_price,
        yearBuilt: property.property_facts.year_built,
        lotSize: parseLotSize(property.property_facts.lot_size), // Parse it here!
        taxes: property.property_facts.taxes,
        city: property.address.city,
      });
      setInsights(result);
    } catch (error) {
      console.error("Failed to get AI insights:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not generate AI insights for this property.",
      });
      setIsOpen(false); // Close dialog on error
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      handleFetchInsights();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="w-full gap-2" variant="outline">
          <Sparkles className="h-4 w-4 text-accent" />
          Get AI Insights
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-accent" />
            AI Selling Points
          </DialogTitle>
          <DialogDescription>
            {`Key advantages for ${property.address.street}, ${property.address.city}.`}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 text-sm">
          {loading && <LoadingSkeleton />}
          {!loading && insights && (
            <div className="space-y-4">
              {insights.insights.map((insight, index) => {
                const Icon = iconMap[insight.icon] || Sparkles;
                return (
                  <div key={index} className="flex items-start gap-4 p-3 bg-secondary/50 rounded-lg border border-border/50">
                    <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/50">
                        <Icon className="h-5 w-5 text-accent" />
                    </div>
                    <p className="font-medium text-foreground text-base pt-1">{insight.point}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
