import { useEffect, useState, useCallback } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CircularTimerProps {
  totalMinutes: number;
  isActive: boolean;
  onComplete?: () => void;
  className?: string;
}

export function CircularTimer({ 
  totalMinutes, 
  isActive: taskIsActive,
  onComplete,
  className = "" 
}: CircularTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(totalMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const totalSeconds = totalMinutes * 60;
  const progress = ((totalSeconds - timeRemaining) / totalSeconds) * 100;
  
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleReset = useCallback(() => {
    setTimeRemaining(totalMinutes * 60);
    setIsRunning(false);
  }, [totalMinutes]);

  useEffect(() => {
    handleReset();
  }, [totalMinutes, handleReset]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning && timeRemaining > 0 && taskIsActive) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            onComplete?.();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => clearInterval(interval);
  }, [isRunning, timeRemaining, taskIsActive, onComplete]);

  return (
    <div className={`flex flex-col items-center gap-6 ${className}`}>
      {/* Timer ring */}
      <div className="relative w-36 h-36 md:w-44 md:h-44">
        <svg 
          className="w-full h-full transform -rotate-90"
          viewBox="0 0 100 100"
        >
          {/* Background track */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            strokeWidth="6"
            className="stroke-timer-track"
          />
          {/* Progress arc */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            className="stroke-timer-progress transition-all duration-1000 ease-linear animate-timer-pulse"
            style={{
              strokeDasharray: circumference,
              strokeDashoffset,
            }}
          />
        </svg>
        
        {/* Time display */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl md:text-4xl font-serif font-medium text-foreground tabular-nums">
            {formatTime(timeRemaining)}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <Button
          variant="zen"
          size="icon"
          onClick={() => setIsRunning(!isRunning)}
          disabled={!taskIsActive}
          aria-label={isRunning ? "Pause timer" : "Start timer"}
        >
          {isRunning ? (
            <Pause className="h-5 w-5" />
          ) : (
            <Play className="h-5 w-5 ml-0.5" />
          )}
        </Button>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={handleReset}
          disabled={!taskIsActive}
          aria-label="Reset timer"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
