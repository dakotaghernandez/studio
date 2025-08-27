
"use client";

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
import MapView from "./map-view";
import { MapPin } from "lucide-react";

type PropertyLocationDialogProps = {
  property: Property;
};

export default function PropertyLocationDialog({ property }: PropertyLocationDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="absolute bottom-2 left-2 text-white h-8 w-8 rounded-full bg-black/30 backdrop-blur-sm hover:bg-black/50 hover:text-white">
            <MapPin className="h-4 w-4" />
            <span className="sr-only">View on map</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl h-[70vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Property Location
          </DialogTitle>
          <DialogDescription>
            {`${property.address.street}, ${property.address.city}, ${property.address.state}`}
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 min-h-0 py-4">
         <MapView properties={[property]} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
