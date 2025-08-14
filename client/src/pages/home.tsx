import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/layout/navbar";
import StatsCards from "@/components/dashboard/stats-cards";
import PerformanceOverview from "@/components/dashboard/performance-overview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, BarChart3 } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen relative">
      {/* Floating Background Shapes */}
      <div className="fixed inset-0 overflow-hidden -z-10">
        <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full animate-float"></div>
        <div className="absolute top-60 right-10 w-24 h-24 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-full animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute bottom-20 left-20 w-40 h-40 bg-gradient-to-r from-primary/10 to-purple-500/10 rounded-full animate-float" style={{ animationDelay: '4s' }}></div>
      </div>

      <Navbar />

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16 animate-slide-up">
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
                Master Your
                <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                  {" "}Placement Journey
                </span>
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
                Comprehensive preparation platform with AI-powered tests, group discussions, and coding challenges to ace your placements.
              </p>
            </div>

            {/* Stats Cards */}
            <StatsCards />
          </div>
        </section>

        {/* Main Dashboard Grid */}
        <section className="py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Tests & Challenges */}
            <div className="lg:col-span-2 space-y-8">
              {/* Quick Start Section */}
              <Card className="glassmorphism border-white/20 hover-lift">
                <CardHeader>
                  <CardTitle className="text-2xl text-gray-900 dark:text-white">Quick Start</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Link href="/aptitude-test">
                      <Button className="w-full bg-gradient-to-r from-primary to-purple-500 hover:shadow-lg transition-all p-6 h-auto" data-testid="button-start-test">
                        <div className="flex flex-col items-center space-y-2">
                          <Play className="w-8 h-8" />
                          <span className="text-lg font-semibold">Start Aptitude Test</span>
                          <span className="text-sm opacity-80">AI-powered questions</span>
                        </div>
                      </Button>
                    </Link>

                    <Link href="/coding-challenge">
                      <Button className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:shadow-lg transition-all p-6 h-auto" data-testid="button-coding-challenge">
                        <div className="flex flex-col items-center space-y-2">
                          <BarChart3 className="w-8 h-8" />
                          <span className="text-lg font-semibold">Weekly Challenge</span>
                          <span className="text-sm opacity-80">Compete & win</span>
                        </div>
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Current Activities */}
              <Card className="glassmorphism border-white/20 hover-lift">
                <CardHeader>
                  <CardTitle className="text-2xl text-gray-900 dark:text-white">Current Activities</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-white/5 dark:bg-black/10 rounded-xl">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-primary to-purple-500 rounded-xl flex items-center justify-center">
                          <Play className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">Logical Reasoning Test</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">20 questions • Medium difficulty</p>
                        </div>
                      </div>
                      <Link href="/aptitude-test?category=logical">
                        <Button variant="outline" size="sm" data-testid="button-continue-test">Continue</Button>
                      </Link>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-white/5 dark:bg-black/10 rounded-xl">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl flex items-center justify-center">
                          <BarChart3 className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">Weekly Challenge</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Two Sum Problem • 5 days left</p>
                        </div>
                      </div>
                      <Link href="/coding-challenge">
                        <Button variant="outline" size="sm" data-testid="button-join-challenge">Join</Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Performance & Discussion */}
            <div className="space-y-8">
              <PerformanceOverview />

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-4">
                <Link href="/group-discussion">
                  <Button className="glassmorphism border-white/20 hover-lift text-center transition-all w-full p-6 h-auto" variant="outline" data-testid="button-join-discussion">
                    <div className="flex flex-col items-center space-y-2">
                      <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center">
                        <BarChart3 className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">Join GD</span>
                    </div>
                  </Button>
                </Link>

                <Link href="/admin-dashboard">
                  <Button className="glassmorphism border-white/20 hover-lift text-center transition-all w-full p-6 h-auto" variant="outline" data-testid="button-view-reports">
                    <div className="flex flex-col items-center space-y-2">
                      <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                        <BarChart3 className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">Reports</span>
                    </div>
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
