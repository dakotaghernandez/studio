
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SidebarProvider, Sidebar, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar"
import Link from "next/link"
import { Building2, LayoutDashboard, List, User, LifeBuoy, Send } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default function HelpPage() {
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
                          <SidebarMenuButton tooltip="Dashboard">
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
                          <SidebarMenuButton tooltip="Help" isActive={true}>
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
                        <h1 className="text-xl font-semibold">Help & Support</h1>
                    </div>
                </header>
                <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-background">
                   <div className="grid gap-8 max-w-4xl mx-auto">
                        <Card>
                            <CardHeader>
                                <CardTitle>Frequently Asked Questions</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Accordion type="single" collapsible className="w-full">
                                    <AccordionItem value="item-1">
                                        <AccordionTrigger>How do I use the AI Insights feature?</AccordionTrigger>
                                        <AccordionContent>
                                            Simply click the "Get AI Insights" button on any property card. Our AI will analyze the property's description and features to provide you with valuable selling points and market context.
                                        </AccordionContent>
                                    </AccordionItem>
                                    <AccordionItem value="item-2">
                                        <AccordionTrigger>How is the "Expiring in less than 60 Days" status calculated?</AccordionTrigger>
                                        <AccordionContent>
                                            Listings are typically on contract for 6 months. We flag a property as "Expiring in less than 60 Days" when its expiration date is within the next 60 days, giving you ample time to prepare your outreach.
                                        </AccordionContent>
                                    </AccordionItem>
                                    <AccordionItem value="item-3">
                                        <AccordionTrigger>Can I export my data?</AccordionTrigger>
                                        <AccordionContent>
                                            Yes! On the main listings page, click the "Export CSV" button in the header to download a CSV file of the currently filtered properties.
                                        </AccordionContent>
                                    </AccordionItem>
                                    <AccordionItem value="item-4">
                                        <AccordionTrigger>How does the "Contact Seller" feature work?</AccordionTrigger>
                                        <AccordionContent>
                                            For listings that are expiring soon, this button opens a dialog with an AI-generated email draft and a list of suggestions for how to find the property owner's contact information using public records.
                                        </AccordionContent>
                                    </AccordionItem>
                                </Accordion>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Contact Support</CardTitle>
                                <CardDescription>Still have questions? Send us a message and we'll get back to you.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="subject">Subject</Label>
                                        <Input id="subject" placeholder="e.g., Issue with dashboard chart" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="message">Message</Label>
                                        <Textarea id="message" placeholder="Please describe your issue or question in detail..." className="min-h-[120px]" />
                                    </div>
                                    <div className="flex justify-end">
                                        <Button type="submit" className="gap-2">
                                            <Send className="h-4 w-4" />
                                            Send Message
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                   </div>
                </main>
            </div>
        </SidebarInset>
    </SidebarProvider>
  );
}

    