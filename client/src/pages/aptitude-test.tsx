import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import Navbar from "@/components/layout/navbar";
import Timer from "@/components/test/timer";
import QuestionCard from "@/components/test/question-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";
import type { Question, TestSession } from "@shared/schema";

export default function AptitudeTest() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [testSession, setTestSession] = useState<TestSession | null>(null);
  const [isTestCompleted, setIsTestCompleted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(1800); // 30 minutes

  const { data: questions, isLoading: questionsLoading } = useQuery({
    queryKey: ['/api/questions'],
    queryFn: () => fetch('/api/questions?category=aptitude&limit=20').then(res => res.json()),
    enabled: isAuthenticated,
  });

  const createTestMutation = useMutation({
    mutationFn: async (testData: any) => {
      const res = await apiRequest('POST', '/api/test-sessions', testData);
      return res.json();
    },
    onSuccess: (session) => {
      setTestSession(session);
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
        description: "Failed to start test. Please try again.",
        variant: "destructive",
      });
    },
  });

  const submitTestMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      const correctAnswers = questions?.reduce((count: number, question: Question, index: number) => {
        return count + (answers[index] === question.correctAnswer ? 1 : 0);
      }, 0) || 0;

      const score = Math.round((correctAnswers / (questions?.length || 1)) * 100);

      const res = await apiRequest('PUT', `/api/test-sessions/${sessionId}`, {
        answers,
        correctAnswers,
        score,
        timeSpent: 1800 - timeRemaining,
        isCompleted: true,
        completedAt: new Date(),
      });
      return res.json();
    },
    onSuccess: (updatedSession) => {
      setTestSession(updatedSession);
      setIsTestCompleted(true);
      queryClient.invalidateQueries({ queryKey: ['/api/analytics/user-stats'] });
      toast({
        title: "Test Submitted Successfully!",
        description: `Your score: ${updatedSession.score}% (${updatedSession.correctAnswers}/${questions?.length} correct)`,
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
        description: "Failed to submit test. Please try again.",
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

  useEffect(() => {
    if (questions && !testSession && !createTestMutation.isPending) {
      createTestMutation.mutate({
        category: 'aptitude',
        totalQuestions: questions.length,
        correctAnswers: 0,
        score: 0,
        timeSpent: 0,
        answers: [],
        isCompleted: false,
      });
      setAnswers(new Array(questions.length).fill(-1));
    }
  }, [questions, testSession]);

  useEffect(() => {
    if (timeRemaining <= 0 && !isTestCompleted && testSession) {
      handleSubmitTest();
    }
  }, [timeRemaining, isTestCompleted, testSession]);

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < (questions?.length || 0) - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitTest = () => {
    if (testSession) {
      submitTestMutation.mutate(testSession.id);
    }
  };

  if (isLoading || questionsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-2xl mx-auto p-8">
          <Card className="glassmorphism border-white/20">
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">No Questions Available</h2>
              <p className="text-gray-600 dark:text-gray-400">Please try again later or contact support.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (isTestCompleted && testSession) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-2xl mx-auto p-8">
          <Card className="glassmorphism border-white/20 text-center">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Test Completed!</h2>
              <div className="space-y-4 mb-8">
                <div className="text-4xl font-bold text-green-500">{testSession.score}%</div>
                <p className="text-gray-600 dark:text-gray-400">
                  {testSession.correctAnswers} out of {testSession.totalQuestions} correct answers
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-500">
                  Time taken: {Math.floor(testSession.timeSpent / 60)}:{(testSession.timeSpent % 60).toString().padStart(2, '0')}
                </p>
              </div>
              <div className="flex justify-center space-x-4">
                <Button onClick={() => window.location.href = '/'} data-testid="button-back-home">
                  Back to Dashboard
                </Button>
                <Button variant="outline" onClick={() => window.location.reload()} data-testid="button-retry-test">
                  Take Another Test
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Test Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Aptitude Test</h1>
              <p className="text-gray-600 dark:text-gray-400">
                Question {currentQuestionIndex + 1} of {questions.length}
              </p>
            </div>
            <Badge variant="secondary" className="bg-gradient-to-r from-primary to-purple-500 text-white">
              Live Test
            </Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Timer and Controls */}
        <Card className="glassmorphism border-white/20 mb-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <Timer 
                initialTime={timeRemaining}
                onTimeUpdate={setTimeRemaining}
                onTimeUp={() => handleSubmitTest()}
              />
              <Button 
                onClick={handleSubmitTest}
                disabled={submitTestMutation.isPending}
                className="bg-gradient-to-r from-primary to-purple-500 hover:shadow-lg transition-all"
                data-testid="button-submit-test"
              >
                {submitTestMutation.isPending ? 'Submitting...' : 'Submit Test'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Question */}
        <QuestionCard
          question={currentQuestion}
          selectedAnswer={answers[currentQuestionIndex]}
          onAnswerSelect={handleAnswerSelect}
          onNext={handleNextQuestion}
          onPrevious={handlePreviousQuestion}
          canGoNext={currentQuestionIndex < questions.length - 1}
          canGoPrevious={currentQuestionIndex > 0}
        />
      </div>
    </div>
  );
}
