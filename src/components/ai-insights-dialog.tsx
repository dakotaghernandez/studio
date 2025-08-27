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
import { Sparkles } from "lucide-react";
import { Skeleton } from "./ui/skeleton";

type AIInsightsDialogProps = {
  property: Property;
};

const LoadingSkeleton = () => (
    <div className="space-y-3 mt-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-5/6" />
    </div>
);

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
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-accent" />
            AI-Powered Insights
          </DialogTitle>
          <DialogDescription>
            {`An AI analysis of ${property.address.street}, ${property.address.city}.`}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 text-sm">
          {loading && <LoadingSkeleton />}
          {!loading && insights && (
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <p>{insights.insights}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
