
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
import { Textarea } from "@/components/ui/textarea";
import { getSellerOutreach, SellerOutreachOutput } from '@/ai/flows/seller-outreach';
import { useToast } from "@/hooks/use-toast";
import { Send, Clipboard, UserSearch, Bot, CheckCircle2 } from "lucide-react";
import { Skeleton } from "./ui/skeleton";

type SellerOutreachDialogProps = {
  property: Property;
};

const LoadingSkeleton = () => (
    <div className="space-y-4 mt-4">
        <div>
            <Skeleton className="h-5 w-32 mb-2" />
            <Skeleton className="h-24 w-full" />
        </div>
        <div>
            <Skeleton className="h-5 w-48 mb-2" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full mt-2" />
            <Skeleton className="h-4 w-3/4 mt-2" />
        </div>
    </div>
);

export default function SellerOutreachDialog({ property }: SellerOutreachDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [outreach, setOutreach] = useState<SellerOutreachOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleFetchOutreach = async () => {
    if (outreach) return; 

    setLoading(true);
    try {
      const result = await getSellerOutreach({
        propertyAddress: `${property.address.street}, ${property.address.city}, ${property.address.state} ${property.address.zip}`,
      });
      setOutreach(result);
    } catch (error) {
      console.error("Failed to get AI outreach:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not generate AI outreach for this property.",
      });
      setIsOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      handleFetchOutreach();
    }
  };

  const handleCopyToClipboard = () => {
    if (outreach?.mailerTemplate) {
      navigator.clipboard.writeText(outreach.mailerTemplate);
      toast({
        title: "Copied!",
        description: "Mailer template copied to clipboard.",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className="w-full gap-2" variant="secondary">
          <Send className="h-4 w-4" />
          Contact Seller
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            AI-Assisted Outreach
          </DialogTitle>
          <DialogDescription>
            {`Seller outreach for ${property.address.street}.`}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 text-sm max-h-[60vh] overflow-y-auto pr-2">
          {loading && <LoadingSkeleton />}
          {!loading && outreach && (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                  <Clipboard className="h-4 w-4 text-primary" />
                  Mailer Template
                </h3>
                <div className="relative">
                  <Textarea
                    readOnly
                    value={outreach.mailerTemplate}
                    className="h-48 bg-muted"
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    className="absolute top-2 right-2 h-7 w-7"
                    onClick={handleCopyToClipboard}
                  >
                    <Clipboard className="h-4 w-4" />
                    <span className="sr-only">Copy</span>
                  </Button>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                    <UserSearch className="h-4 w-4 text-primary" />
                    How to Find Contact Info
                </h3>
                <div className="space-y-3">
                  {outreach.contactSuggestions.split('\n').filter(s => s.trim()).map((suggestion, index) => (
                    <div key={index} className="flex gap-3 items-start p-3 bg-muted/50 rounded-lg border">
                        <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                        <p className="text-muted-foreground">{suggestion.replace(/^- /, '')}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
