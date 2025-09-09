
"use client";

import type { Property } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { TrendingDown, AlertTriangle, Home, DollarSign, ArrowDown, Building, Search, Bot, FileUp } from "lucide-react";
import { useMemo, useState, useRef } from "react";
import { differenceInDays, parseISO } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import MapView from "./map-view";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { searchProperties, PropertySearchOutput } from "@/ai/flows/property-search";
import SearchResults from "./search-results";
import { Skeleton } from "./ui/skeleton";

type DashboardProps = {
  properties: Property[];
};

const ChartTooltip = ({ active, payload, label, formatter }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-background/80 backdrop-blur-sm border border-border/50 p-2 rounded-lg shadow-lg text-sm">
        <p className="font-bold text-foreground mb-1">{label}</p>
        {payload.map((item: any, index: number) => (
          <div key={index} style={{ color: item.color }}>
            {`${item.name}: ${formatter(item.value)}`}
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const DonutChartTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-background/80 backdrop-blur-sm border border-border/50 p-2 rounded-lg shadow-lg text-sm">
        <p className="font-bold text-foreground mb-1" style={{ color: data.fill }}>{data.name}</p>
        <p>{`Properties: ${data.value}`}</p>
      </div>
    );
  }
  return null;
};

const SearchSkeleton = () => (
    <div className="space-y-3 mt-4">
        <div className="flex items-center gap-4 p-2">
           <Skeleton className="h-12 w-12 rounded-lg" />
           <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
           </div>
           <Skeleton className="h-6 w-1/4" />
        </div>
        <div className="flex items-center gap-4 p-2">
           <Skeleton className="h-12 w-12 rounded-lg" />
           <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
           </div>
           <Skeleton className="h-6 w-1/4" />
        </div>
         <div className="flex items-center gap-4 p-2">
           <Skeleton className="h-12 w-12 rounded-lg" />
           <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
           </div>
           <Skeleton className="h-6 w-1/4" />
        </div>
    </div>
);


export default function Dashboard({ properties: initialProperties }: DashboardProps) {
  const [properties, setProperties] = useState<Property[]>(initialProperties);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [lastSearchResults, setLastSearchResults] = useState<{ properties: Property[], metadata: PropertySearchOutput } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const stats = useMemo(() => {
    const totalProperties = properties.length;
    const averagePrice = totalProperties > 0 ? properties.reduce((sum, p) => sum + p.current_price, 0) / totalProperties : 0;
    const priceDrops = properties.filter(p => p.previous_price && p.previous_price > p.current_price).length;
    const expiringSoon = properties.filter(p => {
        try {
          if (!p.expires_at) return false;
          const days = differenceInDays(parseISO(p.expires_at), new Date());
          return days <= 60 && days >= 0;
        } catch (e) {
          return false;
        }
    }).length;

    return { totalProperties, averagePrice, priceDrops, expiringSoon };
  }, [properties]);
  
  const propertiesByCity = useMemo(() => {
    const counts = properties.reduce((acc, property) => {
        if (property?.address?.city) {
            const city = property.address.city;
            acc[city] = (acc[city] || 0) + 1;
        }
        return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts)
      .map(([name, count]) => ({ name, properties: count }))
      .sort((a,b) => b.properties - a.properties);
  }, [properties]);

  const pricePerSqftByCity = useMemo(() => {
     const cities = properties.reduce((acc, property) => {
        if (property?.address?.city && property?.features?.sqft > 0) {
            const city = property.address.city;
            if (!acc[city]) {
                acc[city] = { totalPPS: 0, count: 0 };
            }
            acc[city].totalPPS += property.current_price / property.features.sqft;
            acc[city].count++;
        }
        return acc;
    }, {} as Record<string, { totalPPS: number, count: number }>);

    return Object.entries(cities)
        .map(([name, data]) => ({ name: name, avgPps: data.totalPPS / data.count }))
        .sort((a,b) => b.avgPps - a.avgPps);
  }, [properties]);

  const propertyStatus = useMemo(() => {
    const statuses = properties.reduce((acc, property) => {
      if (property?.status) {
        const status = property.status.charAt(0).toUpperCase() + property.status.slice(1);
        acc[status] = (acc[status] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(statuses).map(([name, value]) => ({ name, value }));
  }, [properties]);

  const recentPriceDrops = useMemo(() => {
    return properties
      .filter(p => p.previous_price && p.previous_price > p.current_price && p.list_date)
      .sort((a, b) => {
        try {
          return parseISO(b.list_date).getTime() - parseISO(a.list_date).getTime()
        } catch(e) {
          return 0
        }
      })
      .slice(0, 5);
  }, [properties]);

  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    setIsSearching(true);
    setLastSearchResults(null);

    try {
      const filters = await searchProperties({ query: searchQuery });

      const filtered = properties.filter(property => {
        return (
          (!filters.zip || property.address?.zip?.includes(filters.zip)) &&
          (!filters.minPrice || property.current_price >= filters.minPrice) &&
          (!filters.maxPrice || property.current_price <= filters.maxPrice) &&
          (!filters.waterview || property.features?.waterview === filters.waterview) &&
          (!filters.pool || property.features?.pool_private === filters.pool)
        );
      });
      setLastSearchResults({ properties: filtered, metadata: filters });

    } catch (error) {
      console.error("Failed to perform natural language search:", error);
      toast({
        variant: "destructive",
        title: "Search Failed",
        description: "The AI search could not be completed. Please try again.",
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const text = e.target?.result as string;
            const jsonData = JSON.parse(text);

            let propertyArray: Property[] | undefined;

            if (Array.isArray(jsonData)) {
                propertyArray = jsonData;
            } 
            else if (typeof jsonData === 'object' && jsonData !== null) {
                const possibleKeys = ['value', 'properties', 'listings', 'results', 'data'];
                const foundKey = possibleKeys.find(key => Array.isArray(jsonData[key]));
                if (foundKey) {
                    propertyArray = jsonData[foundKey];
                }
            }

            if (propertyArray) {
                // In a real app, you'd want to validate each property object with Zod or similar
                setProperties(prev => [...prev, ...propertyArray!]);
                setLastSearchResults(null); // Clear previous search results
                toast({
                    title: "Import Successful",
                    description: `Added ${propertyArray.length} new properties to the dashboard dataset.`,
                });
            } else {
                 throw new Error("JSON file is not in the expected format. It should be an array of properties, or an object containing a property array (e.g., under a 'properties' or 'listings' key).");
            }

        } catch (error) {
            console.error('JSON parsing failed:', error);
            toast({
                variant: "destructive",
                title: "Import Failed",
                description: (error as Error).message || "Could not process the JSON file.",
            });
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) {
                fileInputRef.current.value = ""; // Reset file input
            }
        }
    };
    
    reader.onerror = () => {
        toast({
            variant: "destructive",
            title: "File Error",
            description: "Could not read the selected file.",
        });
        setIsUploading(false);
    };

    if (file.type === "application/json") {
        reader.readAsText(file);
    } else {
        toast({
            variant: "destructive",
            title: "Invalid File Type",
            description: "Please upload a valid JSON file.",
        });
        setIsUploading(false);
    }
  };


  return (
    <div className="grid gap-6 auto-rows-max">
      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-secondary/30 border-border/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
            <Home className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProperties}</div>
          </CardContent>
        </Card>
        <Card className="bg-secondary/30 border-border/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Price</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.averagePrice.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-secondary/30 border-border/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Price Drops</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.priceDrops}</div>
          </CardContent>
        </Card>
        <Card className="bg-secondary/30 border-border/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-400">{stats.expiringSoon}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Natural Language Search */}
        <Card className="lg:col-span-1 bg-secondary/30 border-border/60">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="h-6 w-6 text-primary" />
                  Natural Language Search
                </CardTitle>
                <CardDescription>Use AI to search for properties with a simple sentence.</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSearch} className="flex items-center gap-2">
                    <Input 
                        placeholder="e.g., Show me homes in The Villages with a pool under $500k"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        disabled={isSearching}
                    />
                    <Button type="submit" disabled={isSearching || !searchQuery}>
                        {isSearching ? "Searching..." : "Search"}
                        {!isSearching && <Search className="ml-2 h-4 w-4" />}
                    </Button>
                </form>

                {isSearching && <SearchSkeleton />}
                
                {!isSearching && lastSearchResults && (
                    <SearchResults properties={lastSearchResults.properties} metadata={lastSearchResults.metadata} />
                )}
            </CardContent>
        </Card>

        {/* JSON Upload Card */}
        <Card className="lg:col-span-1 bg-secondary/30 border-border/60">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileUp className="h-6 w-6 text-primary" />
                  Import Listings from File
                </CardTitle>
                <CardDescription>Upload a JSON file with property data to add new listings to the dashboard.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 p-4 border-2 border-dashed border-border rounded-lg">
                  <Input 
                      id="json-upload"
                      type="file"
                      accept=".json"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      disabled={isUploading}
                      className="text-muted-foreground file:text-foreground file:bg-muted file:rounded-md file:px-2 file:py-1 file:border-0 hover:file:bg-primary/20"
                  />
                  <Button onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                      {isUploading ? "Uploading..." : "Upload"}
                  </Button>
              </div>
            </CardContent>
        </Card>
      </div>


      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Properties by City Chart */}
        <Card className="lg:col-span-2 bg-secondary/30 border-border/60">
            <CardHeader>
                <CardTitle>Market Activity by City</CardTitle>
                <CardDescription>Number of active listings in major cities.</CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={propertiesByCity} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <defs>
                          <linearGradient id="colorProperties" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.1}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false}/>
                        <Tooltip content={<ChartTooltip formatter={(value:any) => value} />} cursor={{ fill: 'hsl(var(--primary))', opacity: 0.1 }} />
                        <Bar dataKey="properties" fill="url(#colorProperties)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>

        {/* Map View */}
        <Card className="bg-secondary/30 border-border/60">
             <CardHeader>
                <CardTitle>Property Locations</CardTitle>
                <CardDescription>Geographic distribution of listings.</CardDescription>
            </CardHeader>
            <CardContent className="h-[280px] p-0">
                <MapView properties={properties} />
            </CardContent>
        </Card>

        {/* Avg Price per Sqft Chart */}
        <Card className="lg:col-span-3 bg-secondary/30 border-border/60">
            <CardHeader>
                <CardTitle>Average Price per SqFt by City</CardTitle>
                <CardDescription>Comparing property value intensity across cities.</CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                   <LineChart data={pricePerSqftByCity} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <defs>
                            <linearGradient id="colorAvgPps" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                        <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value.toFixed(0)}`} />
                        <Tooltip content={<ChartTooltip formatter={(value:any) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} />} cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1, strokeDasharray: "3 3" }} />
                        <Line type="monotone" dataKey="avgPps" name="Avg Price/SqFt" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={{ r: 4, fill: "hsl(var(--chart-1))", strokeWidth: 0 }} activeDot={{ r: 6, fill: "hsl(var(--chart-1))" }} />
                   </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>

         {/* Property Status Chart */}
        <Card className="bg-secondary/30 border-border/60">
            <CardHeader>
                <CardTitle>Property Status</CardTitle>
                <CardDescription>Breakdown of current listing statuses.</CardDescription>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                         <defs>
                            {COLORS.map((color, index) => (
                            <radialGradient key={`gradient-${index}`} id={`gradient${index}`}>
                                <stop offset="0%" stopColor={color} stopOpacity={0.4} />
                                <stop offset="100%" stopColor={color} stopOpacity={1} />
                            </radialGradient>
                            ))}
                        </defs>
                        <Pie data={propertyStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} labelLine={false} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                            {propertyStatus.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={`url(#gradient${index % COLORS.length})`} stroke={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip content={<DonutChartTooltip />} />
                        <Legend iconType="circle" />
                    </PieChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
        
        {/* Recent Price Drops */}
        <Card className="lg-col-span-2 bg-secondary/30 border-border/60">
            <CardHeader>
                <CardTitle>Recent Price Drops</CardTitle>
                <CardDescription>The latest properties with reduced prices.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {recentPriceDrops.map(property => (
                        <div key={property.id} className="flex items-center gap-4 p-2 rounded-md hover:bg-secondary/50">
                           <Avatar className="h-12 w-12 border-2 border-border">
                             <AvatarImage src={property.image_url} alt={property.address?.street} />
                             <AvatarFallback><Building /></AvatarFallback>
                           </Avatar>
                           <div className="flex-1">
                                <p className="font-semibold truncate">{property.address?.street}</p>
                                <p className="text-sm text-muted-foreground">{property.address?.city}</p>
                           </div>
                           <div className="text-right">
                               <p className="font-bold text-foreground">{property.current_price.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}</p>
                               <p className="text-sm text-red-400 line-through">{property.previous_price?.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}</p>
                           </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}

    