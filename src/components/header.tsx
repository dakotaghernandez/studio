
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { List, Map, Download, Building2 } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";

type HeaderProps = {
  currentView: "list" | "map";
  onViewChange: (view: "list" | "map") => void;
  onExport: () => void;
  propertyCount: number;
};

export default function Header({
  currentView,
  onViewChange,
  onExport,
  propertyCount,
}: HeaderProps) {
  return (
    <header className="flex items-center justify-between p-4 border-b bg-card h-16 shrink-0">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="md:hidden" />
        <Link href="/listings" className="flex items-center gap-2">
          <Building2 className="h-7 w-7 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight">Digital Forge</h1>
        </Link>
        <span className="text-sm text-muted-foreground mt-1">
          ({propertyCount} properties)
        </span>
      </div>
      <div className="flex items-center gap-2">
        <div className="hidden md:flex items-center gap-1 p-1 rounded-lg bg-muted">
          <Button
            variant={currentView === "list" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => onViewChange("list")}
            className="gap-1"
          >
            <List className="h-4 w-4" />
            List
          </Button>
          <Button
            variant={currentView === "map" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => onViewChange("map")}
            className="gap-1"
          >
            <Map className="h-4 w-4" />
            Map
          </Button>
        </div>
        <Button variant="outline" size="sm" onClick={onExport} className="gap-1">
          <Download className="h-4 w-4" />
          <span className="hidden md:inline">Export CSV</span>
        </Button>
      </div>
    </header>
  );
}
