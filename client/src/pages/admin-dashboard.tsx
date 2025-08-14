import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import QuestionManagement from "@/components/admin/question-management";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Download, Users, BookOpen, MessageSquare, Code, Sparkles, BarChart3 } from "lucide-react";

export default function AdminDashboard() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();

  const generateQuestionsMutation = useMutation({
    mutationFn: async (params: { category: string; difficulty: string; count: number }) => {
      const res = await apiRequest('POST', '/api/questions/generate', params);
      return res.json();
    },
    onSuccess: (questions) => {
      queryClient.invalidateQueries({ queryKey: ['/api/questions'] });
      toast({
        title: "Questions Generated",
        description: `Successfully generated ${questions.length} questions.`,
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => window.location.href = "/api/login", 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to generate questions. Please try again.",
        variant: "destructive",
      });
    },
  });

  const createDiscussionTopicMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/discussions/topics', {});
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Topic Created",
        description: "New discussion topic has been created successfully.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => window.location.href = "/api/login", 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create discussion topic. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => window.location.href = "/api/login", 500);
      return;
    }

    if (!isLoading && isAuthenticated && user?.role !== 'admin') {
      toast({
        title: "Access Denied",
        description: "You don't have admin privileges to access this page.",
        variant: "destructive",
      });
      setTimeout(() => window.location.href = "/", 1000);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  const handleGenerateQuestions = () => {
    generateQuestionsMutation.mutate({
      category: 'aptitude',
      difficulty: 'medium',
      count: 5
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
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

      <div className="relative z-10 max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-300">Manage questions, users, and platform content</p>
          </div>
          <div className="flex space-x-4">
            <Button 
              onClick={handleGenerateQuestions}
              disabled={generateQuestionsMutation.isPending}
              className="bg-gradient-to-r from-primary to-purple-500 hover:shadow-lg transition-all"
              data-testid="button-generate-questions"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {generateQuestionsMutation.isPending ? 'Generating...' : 'Generate Questions'}
            </Button>
            <Button 
              onClick={() => createDiscussionTopicMutation.mutate()}
              disabled={createDiscussionTopicMutation.isPending}
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:shadow-lg transition-all"
              data-testid="button-create-topic"
            >
              <Plus className="w-4 h-4 mr-2" />
              {createDiscussionTopicMutation.isPending ? 'Creating...' : 'Create Topic'}
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="glassmorphism border-white/20 hover-lift">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Active Users</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">347</p>
                  <p className="text-xs text-green-500">+12% from last week</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-primary to-purple-500 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glassmorphism border-white/20 hover-lift">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Questions</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">1,245</p>
                  <p className="text-xs text-blue-500">+25 this week</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glassmorphism border-white/20 hover-lift">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Discussions</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">89</p>
                  <p className="text-xs text-purple-500">+5 active topics</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glassmorphism border-white/20 hover-lift">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Challenges</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">12</p>
                  <p className="text-xs text-green-500">1 active this week</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                  <Code className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="questions" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 glassmorphism">
            <TabsTrigger value="questions" data-testid="tab-questions">Question Bank</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">User Management</TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="questions" className="space-y-6">
            <QuestionManagement />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glassmorphism border-white/20">
                <CardHeader>
                  <CardTitle className="text-xl text-gray-900 dark:text-white">Student Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-white/5 dark:bg-black/10 rounded-lg">
                      <span className="text-gray-700 dark:text-gray-300">Average Test Score</span>
                      <Badge className="bg-green-500/20 text-green-600 dark:text-green-400">83%</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white/5 dark:bg-black/10 rounded-lg">
                      <span className="text-gray-700 dark:text-gray-300">Tests Completed This Week</span>
                      <Badge variant="secondary">156</Badge>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-white/5 dark:bg-black/10 rounded-lg">
                      <span className="text-gray-700 dark:text-gray-300">Discussion Participation</span>
                      <Badge className="bg-blue-500/20 text-blue-600 dark:text-blue-400">78%</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glassmorphism border-white/20">
                <CardHeader>
                  <CardTitle className="text-xl text-gray-900 dark:text-white">Top Performers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white/5 dark:bg-black/10 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-6 bg-yellow-500 text-white text-xs rounded-full flex items-center justify-center font-bold">1</div>
                        <span className="text-gray-700 dark:text-gray-300">Sarah Johnson</span>
                      </div>
                      <Badge className="bg-green-500/20 text-green-600 dark:text-green-400">94.5%</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white/5 dark:bg-black/10 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-6 bg-gray-400 text-white text-xs rounded-full flex items-center justify-center font-bold">2</div>
                        <span className="text-gray-700 dark:text-gray-300">Mike Rodriguez</span>
                      </div>
                      <Badge className="bg-green-500/20 text-green-600 dark:text-green-400">91.2%</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white/5 dark:bg-black/10 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-6 h-6 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center font-bold">3</div>
                        <span className="text-gray-700 dark:text-gray-300">Emma Wilson</span>
                      </div>
                      <Badge className="bg-green-500/20 text-green-600 dark:text-green-400">89.7%</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <Card className="glassmorphism border-white/20">
              <CardHeader>
                <CardTitle className="text-xl text-gray-900 dark:text-white">User Management</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center p-8">
                  <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">User Management Coming Soon</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Advanced user management features will be available in the next update.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card className="glassmorphism border-white/20">
              <CardHeader>
                <CardTitle className="text-xl text-gray-900 dark:text-white">Platform Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-white/5 dark:bg-black/10 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">AI Question Generation</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Enable AI-powered question generation</p>
                    </div>
                    <Badge className="bg-green-500/20 text-green-600 dark:text-green-400">Enabled</Badge>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white/5 dark:bg-black/10 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">Discussion Moderation</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Auto-moderate inappropriate content</p>
                    </div>
                    <Badge className="bg-green-500/20 text-green-600 dark:text-green-400">Enabled</Badge>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white/5 dark:bg-black/10 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">Weekly Challenges</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Automatically create weekly challenges</p>
                    </div>
                    <Badge variant="secondary">Manual</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
