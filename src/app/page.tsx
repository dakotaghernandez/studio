
"use client"

import * as React from "react"
import Link from "next/link"
import { properties as allProperties } from "@/lib/data"
import type { Property } from "@/lib/types"
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar"
import Dashboard from "@/components/dashboard"
import { LayoutDashboard, List, Building2, User, LifeBuoy } from "lucide-react"

export default function DashboardPage() {
    const [properties, setProperties] = React.useState<Property[]>([]);

    React.useEffect(() => {
        // Simulate fetching data from an API
        const fetchProperties = () => {
          setTimeout(() => {
            const processedProperties = allProperties.map(p => {
              if (p.expires_at.includes('new Date()')) {
                // This is a dynamic date, so we need to evaluate it.
                // WARNING: In a real app, never use eval(). This is for demo purposes.
                // Instead, the API should return a fixed ISO string.
                try {
                    const dynamicDate = new Function(`return ${p.expires_at.replace(/'/g, '"')}`)();
                    return { ...p, expires_at: dynamicDate.toISOString() };
                } catch (e) {
                    console.error("Error evaluating dynamic date:", e);
                    // Fallback to a default date if evaluation fails
                    return { ...p, expires_at: new Date().toISOString() };
                }
              }
              return p;
            });
            setProperties(processedProperties);
          }, 500); // Simulate network delay
        };
        fetchProperties();
      }, []);

    return (
        <SidebarProvider>
            <Sidebar variant="sidebar" collapsible="icon" className="border-r border-border/20 bg-card text-card-foreground shadow-lg">
                <div className="flex flex-col h-full p-2">
                  <div className="flex items-center gap-2 p-2">
                    <Building2 className="h-8 w-8 text-primary-foreground" />
                    <h2 className="text-xl font-semibold text-primary-foreground">Digital Forge</h2>
                  </div>
                  <SidebarMenu className="mt-4">
                      <SidebarMenuItem>
                          <Link href="/">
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
                       <Dashboard properties={properties} />
                    </main>
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
