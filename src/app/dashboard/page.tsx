"use client"

import * as React from "react"
import Link from "next/link"
import { fetchCentralFloridaListings, getExpirationStats } from "@/lib/mls-api"
import { properties as fallbackProperties } from "@/lib/data"
import type { Property } from "@/lib/types"
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar"
import Dashboard from "@/components/dashboard"
import { LayoutDashboard, List, Building2, User, LifeBuoy, AlertTriangle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Loading from "../loading"
import { useRouter } from "next/navigation"

export default function DashboardPage() {
    const [properties, setProperties] = React.useState<Property[]>([]);
    const [loading, setLoading] = React.useState(true);
    const { toast } = useToast();
    const router = useRouter();


    React.useEffect(() => {
        const token = localStorage.getItem('user_token');
        if (!token) {
            router.replace('/');
            return;
        }

        const fetchProperties = async () => {
          setLoading(true);
          try {
            const mlsProperties = await fetchCentralFloridaListings();
            setProperties(mlsProperties);
          } catch (error) {
            console.error("Failed to fetch MLS data:", error);
            toast({
              variant: "destructive",
              title: "MLS Data Unavailable",
              description: "Using fallback data. Some features may be limited.",
            });
            setProperties(fallbackProperties);
          } finally {
            setLoading(false);
          }
        };
        
        fetchProperties();
      }, [toast, router]);

    const stats = React.useMemo(() => {
        if (properties.length === 0) {
            return {
                totalProperties: 0,
                averagePrice: 0,
                priceDrops: 0,
                expiring30Days: 0,
            }
        }
        const activeProperties = properties.filter(p => p.status === 'active');
        const expirationStats = getExpirationStats(activeProperties);

        const totalProperties = activeProperties.length;
        const averagePrice = totalProperties > 0 ? activeProperties.reduce((sum, p) => sum + p.current_price, 0) / totalProperties : 0;
        
        return {
            totalProperties,
            averagePrice,
            priceDrops: expirationStats.withPriceDrops,
            expiring30Days: expirationStats.expiring30Days,
        };
    }, [properties]);

    if (loading) {
      return <Loading />;
    }

    return (
        <SidebarProvider>
            <Sidebar variant="sidebar" collapsible="icon" className="border-r border-border/20 bg-card text-card-foreground shadow-lg">
                <div className="flex flex-col h-full p-2">
                  <div className="flex items-center gap-2 p-2">
                    <Building2 className="h-8 w-8 text-primary" />
                    <h2 className="text-xl font-semibold text-primary-foreground">Second Chance</h2>
                  </div>
                  <SidebarMenu className="mt-4">
                      <SidebarMenuItem>
                          <Link href="/dashboard">
                              <SidebarMenuButton tooltip="Dashboard" isActive={true}>
                                  <LayoutDashboard />
                                  Dashboard
                              </SidebarMenuButton>
                          </Link>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                          <Link href="/listings">
                              <SidebarMenuButton tooltip="Listings">
                                  <List />
                                  Listings
                              </SidebarMenuButton>
                          </Link>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                          <Link href="/account">
                              <SidebarMenuButton tooltip="Account">
                                  <User />
                                  Account
                              </SidebarMenuButton>
                          </Link>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                          <Link href="/help">
                              <SidebarMenuButton tooltip="Help">
                                  <LifeBuoy />
                                  Help
                              </SidebarMenuButton>
                          </Link>
                      </SidebarMenuItem>
                  </SidebarMenu>
                </div>
            </Sidebar>
            <SidebarInset>
                <div className="flex flex-col h-screen">
                    <header className="flex items-center justify-between px-4 border-b bg-card/80 backdrop-blur-sm h-16 shrink-0">
                        <div className="flex items-center gap-2">
                            <SidebarTrigger className="md:hidden" />
                            <h1 className="text-xl font-semibold">Dashboard</h1>
                        </div>
                    </header>
                    <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-background">
                       {/* Alert Banner for High Priority Listings */}
                       {stats.expiring30Days > 0 && (
                         <Card className="mb-6 border-yellow-500/50 bg-yellow-500/10">
                           <CardHeader className="pb-4 pt-4">
                             <CardTitle className="flex items-center gap-3 text-lg">
                               <AlertTriangle className="h-5 w-5 text-yellow-400" />
                               <Badge variant="destructive" className="animate-pulse">URGENT</Badge>
                               {stats.expiring30Days} Listing{stats.expiring30Days !== 1 ? 's' : ''} Expiring in 30 Days
                             </CardTitle>
                             <CardDescription className="pt-2">
                               These properties require immediate attention for potential seller outreach.
                             </CardDescription>
                           </CardHeader>
                           <CardContent className="pt-0">
                             <Link href="/listings" className="text-sm font-semibold text-accent hover:underline">
                               View Expiring Listings →
                             </Link>
                           </CardContent>
                         </Card>
                       )}
                       
                       <Dashboard properties={properties} />
                    </main>
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
