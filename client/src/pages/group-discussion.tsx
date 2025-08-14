import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import MessageList from "@/components/discussion/message-list";
import MessageInput from "@/components/discussion/message-input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Clock, Sparkles } from "lucide-react";
import type { DiscussionTopic, DiscussionMessage, User } from "@shared/schema";

export default function GroupDiscussion() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [messageText, setMessageText] = useState("");

  const { data: activeTopic, isLoading: topicLoading } = useQuery<DiscussionTopic>({
    queryKey: ['/api/discussions/active-topic'],
    enabled: isAuthenticated,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery<(DiscussionMessage & { user: User })[]>({
    queryKey: ['/api/discussions', activeTopic?.id, 'messages'],
    enabled: isAuthenticated && !!activeTopic?.id,
    refetchInterval: 5000, // Refresh every 5 seconds for real-time feel
  });

  const createTopicMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/discussions/topics', {});
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/discussions/active-topic'] });
      toast({
        title: "New Topic Created",
        description: "A fresh discussion topic has been generated!",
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
        description: "Failed to create new topic. Please try again.",
        variant: "destructive",
      });
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (message: string) => {
      if (!activeTopic?.id) throw new Error("No active topic");
      const res = await apiRequest('POST', `/api/discussions/${activeTopic.id}/messages`, {
        message: message.trim(),
      });
      return res.json();
    },
    onSuccess: () => {
      setMessageText("");
      queryClient.invalidateQueries({ queryKey: ['/api/discussions', activeTopic?.id, 'messages'] });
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
        description: "Failed to send message. Please try again.",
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
  }, [isAuthenticated, isLoading, toast]);

  const handleSendMessage = () => {
    if (messageText.trim() && !sendMessageMutation.isPending) {
      sendMessageMutation.mutate(messageText);
    }
  };

  const handleMessageSubmit = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getTimeRemaining = (expiresAt: Date | string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    return minutes > 0 ? `${minutes} minutes remaining` : 'Expired';
  };

  if (isLoading || topicLoading) {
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

      <div className="relative z-10 max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Discussion Area */}
          <div className="lg:col-span-3">
            <Card className="glassmorphism border-white/20 h-[calc(100vh-12rem)]">
              <CardHeader className="border-b border-white/20">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl text-gray-900 dark:text-white">Group Discussion</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="bg-green-500/20 text-green-600 dark:text-green-400">
                      <Users className="w-3 h-3 mr-1" />
                      {messages.length > 0 ? `${new Set(messages.map((m: any) => m.userId)).size} Active` : '0 Active'}
                    </Badge>
                    {user?.role === 'admin' && (
                      <Button
                        size="sm"
                        onClick={() => createTopicMutation.mutate()}
                        disabled={createTopicMutation.isPending}
                        className="bg-gradient-to-r from-primary to-purple-500"
                        data-testid="button-create-topic"
                      >
                        <Sparkles className="w-4 h-4 mr-1" />
                        {createTopicMutation.isPending ? 'Creating...' : 'New Topic'}
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-0 h-full flex flex-col">
                {/* Current Topic */}
                {activeTopic && (
                  <div className="p-6 bg-white/5 dark:bg-black/10 border-b border-white/20">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Current Topic</h3>
                        <p className="text-gray-700 dark:text-gray-300 mb-2">{activeTopic.topic}</p>
                        {activeTopic.description && (
                          <p className="text-sm text-gray-600 dark:text-gray-400">{activeTopic.description}</p>
                        )}
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-500">
                        <Clock className="w-4 h-4" />
                        <span>{activeTopic.expiresAt ? getTimeRemaining(activeTopic.expiresAt) : 'No time limit'}</span>
                      </div>
                    </div>
                    {activeTopic.isAiGenerated && (
                      <Badge variant="outline" className="mt-2">
                        <Sparkles className="w-3 h-3 mr-1" />
                        AI Generated
                      </Badge>
                    )}
                  </div>
                )}

                {/* Messages */}
                <div className="flex-1 overflow-hidden">
                  {activeTopic ? (
                    <MessageList 
                      messages={messages} 
                      isLoading={messagesLoading}
                      currentUserId={user?.id}
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center p-8">
                        <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Active Discussion</h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-4">
                          No discussion topic is currently active. Check back later or ask an admin to create one.
                        </p>
                        {user?.role === 'admin' && (
                          <Button
                            onClick={() => createTopicMutation.mutate()}
                            disabled={createTopicMutation.isPending}
                            className="bg-gradient-to-r from-primary to-purple-500"
                            data-testid="button-create-first-topic"
                          >
                            <Sparkles className="w-4 h-4 mr-2" />
                            Create Discussion Topic
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Message Input */}
                {activeTopic && (
                  <div className="p-6 border-t border-white/20">
                    <MessageInput
                      value={messageText}
                      onChange={setMessageText}
                      onSend={handleSendMessage}
                      onKeyPress={handleMessageSubmit}
                      disabled={sendMessageMutation.isPending}
                      placeholder="Share your thoughts..."
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Discussion Guidelines */}
            <Card className="glassmorphism border-white/20">
              <CardHeader>
                <CardTitle className="text-lg text-gray-900 dark:text-white">Discussion Guidelines</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Best Practices:</h4>
                  <ul className="space-y-1">
                    <li>• Stay on topic</li>
                    <li>• Be respectful to others</li>
                    <li>• Support your arguments</li>
                    <li>• Listen and respond thoughtfully</li>
                    <li>• Keep contributions concise</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Recent Topics */}
            <Card className="glassmorphism border-white/20">
              <CardHeader>
                <CardTitle className="text-lg text-gray-900 dark:text-white">Recent Topics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="p-2 bg-white/5 dark:bg-black/10 rounded">
                    "AI in Healthcare: Benefits vs Risks"
                  </div>
                  <div className="p-2 bg-white/5 dark:bg-black/10 rounded">
                    "Remote Work and Productivity"
                  </div>
                  <div className="p-2 bg-white/5 dark:bg-black/10 rounded">
                    "Sustainable Technology Solutions"
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance Tip */}
            <Card className="glassmorphism border-white/20">
              <CardHeader>
                <CardTitle className="text-lg text-gray-900 dark:text-white">💡 Tip</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Active participation in group discussions improves your communication skills and confidence for interviews.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
