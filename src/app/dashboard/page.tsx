
"use client"

import * as React from "react"
import Link from "next/link"
import { properties as allProperties } from "@/lib/data"
import type { Property } from "@/lib/types"
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar"
import Dashboard from "@/components/dashboard"
import MapView from "@/components/map-view"
import Header from "@/components/header"
import { LayoutDashboard, List, Building2, User, LifeBuoy } from "lucide-react"

export default function DashboardPage() {
    const [properties, setProperties] = React.useState<Property[]>(allProperties);

    return (
        <SidebarProvider>
            <Sidebar variant="sidebar" collapsible="icon" className="border-r border-border/20 bg-card text-card-foreground shadow-lg">
                <div className="flex flex-col h-full p-2">
                  <div className="flex items-center gap-2 p-2">
                    <Building2 className="h-8 w-8 text-primary-foreground" />
                    <h2 className="text-xl font-semibold text-primary-foreground">PropAI</h2>
                  </div>
                  <SidebarMenu className="mt-4">
                      <SidebarMenuItem>
                          <Link href="/">
                              <SidebarMenuButton tooltip="Listings" isActive={false}>
                                  <List />
                                  Listings
                              </SidebarMenuButton>
                          </Link>
                      </SidebarMenuItem>
                      <SidebarMenuItem>
                          <Link href="/dashboard">
                              <SidebarMenuButton tooltip="Dashboard" isActive={true}>
                                  <LayoutDashboard />
                                  Dashboard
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
                    <header className="flex items-center justify-between p-4 border-b bg-card h-16 shrink-0">
                        <div className="flex items-center gap-2">
                            <SidebarTrigger className="md:hidden" />
                            <h1 className="text-xl font-semibold">Dashboard</h1>
                        </div>
                    </header>
                    <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-background">
                       <div className="grid gap-6 lg:grid-cols-2">
                          <div className="lg:col-span-2">
                            <Dashboard properties={properties} />
                          </div>
                          <div className="lg:col-span-2 h-[500px]">
                            <MapView properties={properties} />
                          </div>
                       </div>
                    </main>
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
