
import { Building2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <div className="flex animate-flash items-center gap-4">
        <Building2 className="h-16 w-16 text-primary" />
        <h1 className="text-4xl font-bold tracking-wider text-foreground">
          Digital Forge
        </h1>
      </div>
    </div>
  );
}
