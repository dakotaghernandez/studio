
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SidebarProvider, Sidebar, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar"
import Link from "next/link"
import { Building2, LayoutDashboard, List, User, LifeBuoy } from "lucide-react"

export default function AccountPage() {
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
                          <SidebarMenuButton tooltip="Listings">
                              <List />
                              Listings
                          </SidebarMenuButton>
                      </Link>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                      <Link href="/dashboard">
                          <SidebarMenuButton tooltip="Dashboard">
                              <LayoutDashboard />
                              Dashboard
                          </SidebarMenuButton>
                      </Link>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                      <Link href="/account">
                          <SidebarMenuButton tooltip="Account" isActive={true}>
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
                        <h1 className="text-xl font-semibold">Account</h1>
                    </div>
                </header>
                <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-background">
                   <Card>
                        <CardHeader>
                            <CardTitle>Account Information</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p>This is a placeholder for the account page.</p>
                        </CardContent>
                   </Card>
                </main>
            </div>
        </SidebarInset>
    </SidebarProvider>
  );
}
