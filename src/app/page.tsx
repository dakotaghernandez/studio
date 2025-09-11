
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        // Simulate API call
        setTimeout(() => {
            if ((email === "agent@digitalforge.com" && password === "password123") || (email === "Jeff.sallyloveteam@gmail.com" && password === "Jedi1952!") || (email === "test@test.com" && password === "admin")) {
                // In a real app, you'd get a token from your auth provider
                localStorage.setItem("user_token", "dummy_token");
                toast({
                    title: "Login Successful",
                    description: "Welcome back to the command center.",
                });
                router.push("/dashboard");
            } else {
                 toast({
                    variant: "destructive",
                    title: "Login Failed",
                    description: "Invalid email or password.",
                });
                setIsLoading(false);
            }
        }, 1000);
    };

    return (
        <div className="flex h-screen w-full items-center justify-center bg-background p-4">
            <div className="absolute top-8 flex items-center gap-4 text-center">
                 <Building2 className="h-10 w-10 text-primary" />
                 <h1 className="text-4xl font-bold tracking-wider text-foreground">
                    Second Chance
                </h1>
            </div>
            <Card className="w-full max-w-sm border-border/60 bg-secondary/30">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl">Broker Login</CardTitle>
                    <CardDescription>Enter your credentials to access the platform.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="agent@digitalforge.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={isLoading}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={isLoading}
                            />
                        </div>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? "Authenticating..." : "Login"}
                            {!isLoading && <LogIn className="ml-2 h-4 w-4" />}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
