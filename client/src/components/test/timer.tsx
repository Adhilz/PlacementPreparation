import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface TimerProps {
  initialTime: number; // in seconds
  onTimeUpdate?: (timeRemaining: number) => void;
  onTimeUp?: () => void;
}

export default function Timer({ initialTime, onTimeUpdate, onTimeUp }: TimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(initialTime);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        const newTime = Math.max(0, prev - 1);
        onTimeUpdate?.(newTime);
        
        if (newTime === 0) {
          onTimeUp?.();
          clearInterval(interval);
        }
        
        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [onTimeUpdate, onTimeUp]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgressPercentage = () => {
    return ((initialTime - timeRemaining) / initialTime) * 100;
  };

  const getTimeColor = () => {
    if (timeRemaining <= 300) return 'text-red-500'; // Last 5 minutes
    if (timeRemaining <= 600) return 'text-yellow-500'; // Last 10 minutes
    return 'text-gray-900 dark:text-white';
  };

  return (
    <div className="flex items-center space-x-4" data-testid="timer">
      <div className="relative w-16 h-16">
        <svg className="w-16 h-16" viewBox="0 0 36 36">
          {/* Background circle */}
          <path
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="2"
          />
          {/* Progress circle */}
          <path
            className="progress-ring"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            stroke="url(#timerGradient)"
            strokeWidth="2"
            strokeDasharray={`${getProgressPercentage()}, 100`}
          />
          <defs>
            <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" style={{ stopColor: '#6366F1' }} />
              <stop offset="100%" style={{ stopColor: '#8B5CF6' }} />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <Clock className={`w-6 h-6 ${getTimeColor()}`} />
        </div>
      </div>
      
      <div>
        <p className="text-sm text-gray-600 dark:text-gray-400">Time Remaining</p>
        <p className={`text-xl font-bold ${getTimeColor()}`} data-testid="time-display">
          {formatTime(timeRemaining)}
        </p>
      </div>
    </div>
  );
}
