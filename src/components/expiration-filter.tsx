"use client";

import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Clock } from "lucide-react";

export type ExpirationFilter = "all" | "30days" | "60days" | "90days";

interface ExpirationFilterProps {
  value: ExpirationFilter;
  onChange: (value: ExpirationFilter) => void;
  counts?: {
    all: number;
    "30days": number;
    "60days": number;
    "90days": number;
  };
}

export default function ExpirationFilterComponent({ value, onChange, counts }: ExpirationFilterProps) {
  return (
    <div>
      <Label className="flex items-center gap-2 mb-3 text-sm font-medium">
        <Clock className="h-4 w-4" />
        Expiration Timeline
      </Label>
      <RadioGroup value={value} onValueChange={(v) => onChange(v as ExpirationFilter)}>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="all" id="all" />
          <Label htmlFor="all" className="font-normal cursor-pointer">
            All Active {counts && `(${counts.all})`}
          </Label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="30days" id="30days" />
          <Label htmlFor="30days" className="font-normal cursor-pointer">
            Expires in 30 days {counts && `(${counts["30days"]})`}
          </Label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="60days" id="60days" />
          <Label htmlFor="60days" className="font-normal cursor-pointer">
            Expires in 60 days {counts && `(${counts["60days"]})`}
          </Label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem value="90days" id="90days" />
          <Label htmlFor="90days" className="font-normal cursor-pointer">
            Expires in 90 days {counts && `(${counts["90days"]})`}
          </Label>
        </div>
      </RadioGroup>
    </div>
  );
}
