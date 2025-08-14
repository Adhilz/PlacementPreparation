import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Question } from "@shared/schema";

interface QuestionCardProps {
  question: Question;
  selectedAnswer: number;
  onAnswerSelect: (answerIndex: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  canGoNext: boolean;
  canGoPrevious: boolean;
}

export default function QuestionCard({
  question,
  selectedAnswer,
  onAnswerSelect,
  onNext,
  onPrevious,
  canGoNext,
  canGoPrevious
}: QuestionCardProps) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-500/20 text-green-600 dark:text-green-400';
      case 'medium': return 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400';
      case 'hard': return 'bg-red-500/20 text-red-600 dark:text-red-400';
      default: return 'bg-gray-500/20 text-gray-600 dark:text-gray-400';
    }
  };

  return (
    <Card className="glassmorphism border-white/20" data-testid="question-card">
      <CardContent className="p-8">
        {/* Question Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-4">
              <Badge variant="outline" className={getDifficultyColor(question.difficulty)}>
                {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
              </Badge>
              <Badge variant="secondary">
                {question.category.charAt(0).toUpperCase() + question.category.slice(1)}
              </Badge>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white leading-relaxed">
              {question.question}
            </h3>
          </div>
        </div>

        {/* Answer Options */}
        <div className="space-y-3 mb-8" data-testid="answer-options">
          {question.options.map((option, index) => (
            <label
              key={index}
              className={`flex items-center p-4 rounded-lg cursor-pointer transition-all ${
                selectedAnswer === index
                  ? 'bg-primary/20 border-2 border-primary'
                  : 'bg-white/10 dark:bg-black/20 border-2 border-transparent hover:bg-white/20 dark:hover:bg-black/30'
              }`}
              data-testid={`option-${index}`}
            >
              <input
                type="radio"
                name={`question-${question.id}`}
                checked={selectedAnswer === index}
                onChange={() => onAnswerSelect(index)}
                className="sr-only"
              />
              <div className={`w-4 h-4 rounded-full border-2 mr-4 flex items-center justify-center ${
                selectedAnswer === index
                  ? 'border-primary bg-primary'
                  : 'border-gray-400'
              }`}>
                {selectedAnswer === index && (
                  <div className="w-2 h-2 rounded-full bg-white"></div>
                )}
              </div>
              <span className="text-gray-700 dark:text-gray-300 flex-1">
                <span className="font-medium mr-2">{String.fromCharCode(65 + index)})</span>
                {option}
              </span>
            </label>
          ))}
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={onPrevious}
            disabled={!canGoPrevious}
            className="flex items-center space-x-2"
            data-testid="button-previous"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </Button>

          <div className="text-sm text-gray-600 dark:text-gray-400">
            {selectedAnswer !== -1 ? 'Answer selected' : 'Select an answer'}
          </div>

          <Button
            onClick={onNext}
            disabled={!canGoNext}
            className="flex items-center space-x-2 bg-gradient-to-r from-primary to-purple-500 hover:shadow-lg transition-all"
            data-testid="button-next"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
