
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SidebarProvider, Sidebar, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar"
import Link from "next/link"
import { Building2, LayoutDashboard, List, User, LifeBuoy, Bell, Mail, CreditCard } from "lucide-react"
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function AccountPage() {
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
                   <div className="grid gap-6 max-w-3xl mx-auto">
                        <Card>
                            <CardHeader>
                                <CardTitle>User Profile</CardTitle>
                                <CardDescription>Manage your profile information.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Name</Label>
                                    <Input id="name" defaultValue="Jane Doe" readOnly />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" type="email" defaultValue="jane.doe@example.com" readOnly />
                                </div>
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                                <CardTitle>Subscription</CardTitle>
                                <CardDescription>Manage your billing and subscription details.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                               <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
                                    <div>
                                        <h3 className="font-semibold">Pro Plan</h3>
                                        <p className="text-sm text-muted-foreground">Billed monthly. Next payment on Aug 1, 2024.</p>
                                    </div>
                                    <Button variant="outline">Manage Subscription</Button>
                               </div>
                               <div className="flex items-center gap-2">
                                    <CreditCard className="h-5 w-5 text-muted-foreground" />
                                    <span className="text-muted-foreground">Visa ending in 1234</span>
                               </div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Notification Settings</CardTitle>
                                <CardDescription>Choose what you want to be notified about.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="listing-alerts" className="flex flex-col gap-1">
                                      <span>Expiring Listing Alerts</span>
                                      <span className="font-normal text-sm text-muted-foreground">Notify me about listings expiring soon.</span>
                                    </Label>
                                    <Switch id="listing-alerts" defaultChecked />
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="price-drops" className="flex flex-col gap-1">
                                      <span>Price Drop Notifications</span>
                                      <span className="font-normal text-sm text-muted-foreground">Receive alerts when a property's price drops.</span>
                                    </Label>
                                    <Switch id="price-drops" defaultChecked />
                                </div>
                                <Separator />
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="newsletter" className="flex flex-col gap-1">
                                      <span>Digital Forge Newsletter</span>
                                      <span className="font-normal text-sm text-muted-foreground">Get our weekly market insights newsletter.</span>
                                    </Label>
                                    <Switch id="newsletter" />
                                </div>
                            </CardContent>
                        </Card>
                   </div>
                </main>
            </div>
        </SidebarInset>
    </SidebarProvider>
  );
}
