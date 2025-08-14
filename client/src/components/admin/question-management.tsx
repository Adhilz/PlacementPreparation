import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Edit2, Trash2, Brain, BookOpen } from "lucide-react";
import type { Question } from "@shared/schema";

export default function QuestionManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [formData, setFormData] = useState({
    question: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
    explanation: '',
    category: 'aptitude',
    difficulty: 'medium'
  });

  const { data: questions = [], isLoading } = useQuery<Question[]>({
    queryKey: ['/api/questions'],
  });

  const createQuestionMutation = useMutation({
    mutationFn: async (questionData: any) => {
      const res = await apiRequest('POST', '/api/questions', questionData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/questions'] });
      setIsDialogOpen(false);
      resetForm();
      toast({
        title: "Question Created",
        description: "New question has been added successfully.",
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
        description: "Failed to create question. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      explanation: '',
      category: 'aptitude',
      difficulty: 'medium'
    });
    setEditingQuestion(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.question.trim() || formData.options.some(opt => !opt.trim())) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createQuestionMutation.mutate({
      question: formData.question,
      options: formData.options,
      correctAnswer: formData.correctAnswer,
      explanation: formData.explanation,
      category: formData.category,
      difficulty: formData.difficulty,
    });
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500/20 text-green-600 dark:text-green-400';
      case 'medium': return 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400';
      case 'hard': return 'bg-red-500/20 text-red-600 dark:text-red-400';
      default: return 'bg-gray-500/20 text-gray-600 dark:text-gray-400';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'aptitude': return 'bg-blue-500/20 text-blue-600 dark:text-blue-400';
      case 'logical': return 'bg-purple-500/20 text-purple-600 dark:text-purple-400';
      case 'technical': return 'bg-green-500/20 text-green-600 dark:text-green-400';
      case 'verbal': return 'bg-orange-500/20 text-orange-600 dark:text-orange-400';
      case 'quantitative': return 'bg-pink-500/20 text-pink-600 dark:text-pink-400';
      default: return 'bg-gray-500/20 text-gray-600 dark:text-gray-400';
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card className="glassmorphism border-white/20">
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="question-management">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="glassmorphism border-white/20 text-center">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {questions.filter((q: Question) => q.category === 'aptitude').length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Aptitude</div>
          </CardContent>
        </Card>
        
        <Card className="glassmorphism border-white/20 text-center">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {questions.filter((q: Question) => q.category === 'logical').length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Logical</div>
          </CardContent>
        </Card>
        
        <Card className="glassmorphism border-white/20 text-center">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {questions.filter((q: Question) => q.category === 'technical').length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Technical</div>
          </CardContent>
        </Card>
        
        <Card className="glassmorphism border-white/20 text-center">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {questions.length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total</div>
          </CardContent>
        </Card>
      </div>

      {/* Questions List */}
      <Card className="glassmorphism border-white/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl text-gray-900 dark:text-white flex items-center">
              <BookOpen className="w-5 h-5 mr-2" />
              Question Bank
            </CardTitle>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="bg-gradient-to-r from-primary to-purple-500 hover:shadow-lg transition-all"
                  data-testid="button-add-question"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Question
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl glassmorphism border-white/20">
                <DialogHeader>
                  <DialogTitle>
                    {editingQuestion ? 'Edit Question' : 'Add New Question'}
                  </DialogTitle>
                </DialogHeader>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Question Text */}
                  <div>
                    <label className="text-sm font-medium text-gray-900 dark:text-white">
                      Question *
                    </label>
                    <Textarea
                      value={formData.question}
                      onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                      placeholder="Enter the question..."
                      className="mt-1"
                      required
                      data-testid="input-question-text"
                    />
                  </div>

                  {/* Options */}
                  <div>
                    <label className="text-sm font-medium text-gray-900 dark:text-white mb-2 block">
                      Answer Options *
                    </label>
                    <div className="space-y-2">
                      {formData.options.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <span className="text-sm font-medium w-8">
                            {String.fromCharCode(65 + index)})
                          </span>
                          <Input
                            value={option}
                            onChange={(e) => updateOption(index, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + index)}`}
                            required
                            data-testid={`input-option-${index}`}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setFormData({ ...formData, correctAnswer: index })}
                            className={formData.correctAnswer === index ? 'bg-green-500/20 border-green-500' : ''}
                            data-testid={`button-correct-${index}`}
                          >
                            {formData.correctAnswer === index ? 'Correct' : 'Mark Correct'}
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Category and Difficulty */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-900 dark:text-white">
                        Category
                      </label>
                      <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                        <SelectTrigger className="mt-1" data-testid="select-category">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="aptitude">Aptitude</SelectItem>
                          <SelectItem value="logical">Logical</SelectItem>
                          <SelectItem value="technical">Technical</SelectItem>
                          <SelectItem value="verbal">Verbal</SelectItem>
                          <SelectItem value="quantitative">Quantitative</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-900 dark:text-white">
                        Difficulty
                      </label>
                      <Select value={formData.difficulty} onValueChange={(value) => setFormData({ ...formData, difficulty: value })}>
                        <SelectTrigger className="mt-1" data-testid="select-difficulty">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy">Easy</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Explanation */}
                  <div>
                    <label className="text-sm font-medium text-gray-900 dark:text-white">
                      Explanation (Optional)
                    </label>
                    <Textarea
                      value={formData.explanation}
                      onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                      placeholder="Explain why this answer is correct..."
                      className="mt-1"
                      data-testid="input-explanation"
                    />
                  </div>

                  {/* Submit Buttons */}
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsDialogOpen(false)}
                      data-testid="button-cancel"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createQuestionMutation.isPending}
                      className="bg-gradient-to-r from-primary to-purple-500"
                      data-testid="button-save-question"
                    >
                      {createQuestionMutation.isPending ? 'Saving...' : 'Save Question'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        
        <CardContent>
          {questions.length === 0 ? (
            <div className="text-center p-8">
              <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Questions Yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Start building your question bank by adding some questions.
              </p>
              <Button 
                onClick={() => setIsDialogOpen(true)}
                className="bg-gradient-to-r from-primary to-purple-500"
                data-testid="button-add-first-question"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add First Question
              </Button>
            </div>
          ) : (
            <div className="space-y-4" data-testid="questions-list">
              {questions.map((question: Question) => (
                <div 
                  key={question.id} 
                  className="p-4 bg-white/5 dark:bg-black/10 rounded-lg border border-white/10"
                  data-testid={`question-${question.id}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge className={getCategoryColor(question.category)}>
                          {question.category.charAt(0).toUpperCase() + question.category.slice(1)}
                        </Badge>
                        <Badge className={getDifficultyColor(question.difficulty)}>
                          {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
                        </Badge>
                        {question.isAiGenerated && (
                          <Badge variant="outline" className="text-purple-600 dark:text-purple-400">
                            <Brain className="w-3 h-3 mr-1" />
                            AI Generated
                          </Badge>
                        )}
                      </div>
                      <p className="text-gray-900 dark:text-white font-medium mb-2">
                        {question.question}
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        {question.options.map((option, index) => (
                          <div 
                            key={index}
                            className={`p-2 rounded ${
                              index === question.correctAnswer 
                                ? 'bg-green-500/20 text-green-600 dark:text-green-400 font-medium' 
                                : 'text-gray-600 dark:text-gray-400'
                            }`}
                          >
                            {String.fromCharCode(65 + index)}) {option}
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex space-x-2 ml-4">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="hover:bg-blue-500/10"
                        data-testid={`button-edit-${question.id}`}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="hover:bg-red-500/10 text-red-600"
                        data-testid={`button-delete-${question.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
