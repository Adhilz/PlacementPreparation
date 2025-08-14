import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import Leaderboard from "@/components/challenge/leaderboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Code, Trophy, Clock, Users, ExternalLink, CheckCircle, XCircle } from "lucide-react";
import type { CodingChallenge, ChallengeSubmission, User } from "@shared/schema";

export default function CodingChallenge() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [submissionResult, setSubmissionResult] = useState<'accepted' | 'rejected' | null>(null);

  const { data: currentChallenge, isLoading: challengeLoading } = useQuery<CodingChallenge>({
    queryKey: ['/api/challenges/current'],
    enabled: isAuthenticated,
  });

  const { data: leaderboard = [], isLoading: leaderboardLoading } = useQuery<(ChallengeSubmission & { user: User })[]>({
    queryKey: ['/api/challenges', currentChallenge?.id, 'leaderboard'],
    enabled: isAuthenticated && !!currentChallenge?.id,
  });

  const submitChallengeMutation = useMutation({
    mutationFn: async (isAccepted: boolean) => {
      if (!currentChallenge?.id) throw new Error("No active challenge");
      const res = await apiRequest('POST', `/api/challenges/${currentChallenge.id}/submit`, {
        isAccepted,
      });
      return res.json();
    },
    onSuccess: (submission) => {
      setSubmissionResult(submission.isAccepted ? 'accepted' : 'rejected');
      queryClient.invalidateQueries({ queryKey: ['/api/challenges', currentChallenge?.id, 'leaderboard'] });
      queryClient.invalidateQueries({ queryKey: ['/api/analytics/user-stats'] });
      toast({
        title: submission.isAccepted ? "Submission Accepted!" : "Submission Rejected",
        description: submission.isAccepted 
          ? `Great job! You earned ${submission.points} points.`
          : "Keep trying! You can submit again.",
        variant: submission.isAccepted ? "default" : "destructive",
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
        description: "Failed to submit solution. Please try again.",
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

  const getDaysRemaining = (endDate: Date | string) => {
    const now = new Date();
    const end = new Date(endDate);
    const diff = end.getTime() - now.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return Math.max(0, days);
  };

  const getWeekProgress = (startDate: Date | string, endDate: Date | string) => {
    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);
    const total = end.getTime() - start.getTime();
    const elapsed = now.getTime() - start.getTime();
    return Math.min(100, Math.max(0, (elapsed / total) * 100));
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500/20 text-green-600 dark:text-green-400';
      case 'medium': return 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400';
      case 'hard': return 'bg-red-500/20 text-red-600 dark:text-red-400';
      default: return 'bg-gray-500/20 text-gray-600 dark:text-gray-400';
    }
  };

  const handleSubmitSolution = (isAccepted: boolean) => {
    submitChallengeMutation.mutate(isAccepted);
  };

  if (isLoading || challengeLoading) {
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

      <div className="relative z-10 max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
            Weekly
            <span className="bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">
              {" "}Coding Challenge
            </span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Test your programming skills with our weekly challenges and compete on the leaderboard.
          </p>
        </div>

        {!currentChallenge ? (
          <Card className="glassmorphism border-white/20 max-w-2xl mx-auto">
            <CardContent className="p-8 text-center">
              <Code className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">No Active Challenge</h3>
              <p className="text-gray-600 dark:text-gray-400">
                There's no coding challenge active at the moment. Check back soon for the next weekly challenge!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Challenge Area */}
            <div className="lg:col-span-2 space-y-8">
              {/* Challenge Info */}
              <Card className="glassmorphism border-white/20">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-2xl text-gray-900 dark:text-white mb-2">
                        {currentChallenge.title}
                      </CardTitle>
                      <div className="flex items-center space-x-3">
                        <Badge className={getDifficultyColor(currentChallenge.difficulty)}>
                          {currentChallenge.difficulty.charAt(0).toUpperCase() + currentChallenge.difficulty.slice(1)}
                        </Badge>
                        <Badge variant="outline" className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {getDaysRemaining(currentChallenge.weekEndDate)} days left
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Week Progress */}
                  <div>
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                      <span>Week Progress</span>
                      <span>{Math.round(getWeekProgress(currentChallenge.weekStartDate, currentChallenge.weekEndDate))}%</span>
                    </div>
                    <Progress value={getWeekProgress(currentChallenge.weekStartDate, currentChallenge.weekEndDate)} className="h-2" />
                  </div>

                  {/* Description */}
                  <div className="prose dark:prose-invert max-w-none">
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      {currentChallenge.description}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-4">
                    {currentChallenge.problemUrl && (
                      <Button 
                        className="bg-gradient-to-r from-primary to-purple-500 hover:shadow-lg transition-all"
                        onClick={() => window.open(currentChallenge.problemUrl || '', '_blank')}
                        data-testid="button-view-problem"
                      >
                        <ExternalLink className="w-4 h-4 mr-2" />
                        View Problem
                      </Button>
                    )}
                    
                    {/* Mock submission buttons */}
                    <div className="flex space-x-2">
                      <Button 
                        variant="outline"
                        onClick={() => handleSubmitSolution(true)}
                        disabled={submitChallengeMutation.isPending}
                        className="border-green-500 text-green-600 hover:bg-green-500/10"
                        data-testid="button-submit-accepted"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Submit (Accepted)
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={() => handleSubmitSolution(false)}
                        disabled={submitChallengeMutation.isPending}
                        className="border-red-500 text-red-600 hover:bg-red-500/10"
                        data-testid="button-submit-rejected"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Submit (Rejected)
                      </Button>
                    </div>
                  </div>

                  {/* Submission Result */}
                  {submissionResult && (
                    <div className={`p-4 rounded-lg ${
                      submissionResult === 'accepted' 
                        ? 'bg-green-500/10 border border-green-500/20' 
                        : 'bg-red-500/10 border border-red-500/20'
                    }`}>
                      <div className="flex items-center space-x-2">
                        {submissionResult === 'accepted' ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-500" />
                        )}
                        <span className={`font-semibold ${
                          submissionResult === 'accepted' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                        }`}>
                          {submissionResult === 'accepted' ? 'Solution Accepted!' : 'Solution Rejected'}
                        </span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Challenge Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="glassmorphism border-white/20 text-center">
                  <CardContent className="p-6">
                    <div className="text-2xl font-bold text-green-500 mb-1">
                      {leaderboard.filter((s: any) => s.isAccepted).length}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Accepted</div>
                  </CardContent>
                </Card>
                
                <Card className="glassmorphism border-white/20 text-center">
                  <CardContent className="p-6">
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {leaderboard.length}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Submissions</div>
                  </CardContent>
                </Card>

                <Card className="glassmorphism border-white/20 text-center">
                  <CardContent className="p-6">
                    <div className="text-2xl font-bold text-primary mb-1">
                      {new Set(leaderboard.map((s: any) => s.userId)).size}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Participants</div>
                  </CardContent>
                </Card>

                <Card className="glassmorphism border-white/20 text-center">
                  <CardContent className="p-6">
                    <div className="text-2xl font-bold text-purple-500 mb-1">
                      {leaderboard.length > 0 ? Math.round((leaderboard.filter((s: any) => s.isAccepted).length / leaderboard.length) * 100) : 0}%
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">Success Rate</div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Leaderboard */}
              <Leaderboard 
                leaderboard={leaderboard} 
                isLoading={leaderboardLoading}
                currentUserId={user?.id}
              />

              {/* Tips */}
              <Card className="glassmorphism border-white/20">
                <CardHeader>
                  <CardTitle className="text-lg text-gray-900 dark:text-white flex items-center">
                    <Trophy className="w-5 h-5 mr-2" />
                    Pro Tips
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                  <div className="p-3 bg-white/5 dark:bg-black/10 rounded-lg">
                    <strong className="text-gray-900 dark:text-white">Read carefully:</strong> Understand the problem constraints before coding.
                  </div>
                  <div className="p-3 bg-white/5 dark:bg-black/10 rounded-lg">
                    <strong className="text-gray-900 dark:text-white">Test edge cases:</strong> Consider empty inputs, large numbers, and boundary conditions.
                  </div>
                  <div className="p-3 bg-white/5 dark:bg-black/10 rounded-lg">
                    <strong className="text-gray-900 dark:text-white">Optimize:</strong> Think about time and space complexity improvements.
                  </div>
                </CardContent>
              </Card>

              {/* Previous Challenges */}
              <Card className="glassmorphism border-white/20">
                <CardHeader>
                  <CardTitle className="text-lg text-gray-900 dark:text-white">Previous Challenges</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="p-2 bg-white/5 dark:bg-black/10 rounded text-sm">
                    <div className="font-medium text-gray-900 dark:text-white">Binary Tree Traversal</div>
                    <div className="text-gray-600 dark:text-gray-400">Medium • Week 1</div>
                  </div>
                  <div className="p-2 bg-white/5 dark:bg-black/10 rounded text-sm">
                    <div className="font-medium text-gray-900 dark:text-white">Array Manipulation</div>
                    <div className="text-gray-600 dark:text-gray-400">Easy • Week 2</div>
                  </div>
                  <div className="p-2 bg-white/5 dark:bg-black/10 rounded text-sm">
                    <div className="font-medium text-gray-900 dark:text-white">Dynamic Programming</div>
                    <div className="text-gray-600 dark:text-gray-400">Hard • Week 3</div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
