import { useState } from "react";
import { Check, Sparkles, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CircularTimer } from "./CircularTimer";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useSound } from "@/utils/audio";

interface Task {
  id: string;
  title: string;
  description?: string;
  is_completed: boolean;
  is_active: boolean;
  estimated_minutes: number;
  subtasks?: Task[];
}

interface FocusIslandProps {
  task: Task | null;
  onComplete: (taskId: string) => void;
  onBreakItDown: (taskId: string) => void;
  onAddTask: () => void;
  isBreakingDown: boolean;
}

export function FocusIsland({ 
  task, 
  onComplete, 
  onBreakItDown,
  onAddTask,
  isBreakingDown 
}: FocusIslandProps) {
  const [completedSubtasks, setCompletedSubtasks] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const { play } = useSound();

  const handleSubtaskToggle = async (subtaskId: string, completed: boolean) => {
    const newCompleted = new Set(completedSubtasks);
    if (completed) {
      newCompleted.add(subtaskId);
      play('check'); // Play check sound when completing subtask
    } else {
      newCompleted.delete(subtaskId);
    }
    setCompletedSubtasks(newCompleted);

    // Update in database
    const { error } = await supabase
      .from('tasks')
      .update({ is_completed: completed })
      .eq('id', subtaskId);

    if (error) {
      toast({
        title: "Couldn't save",
        description: "Please try again",
        variant: "destructive"
      });
    }
  };

  const allSubtasksComplete = task?.subtasks && 
    task.subtasks.length > 0 && 
    task.subtasks.every(st => completedSubtasks.has(st.id) || st.is_completed);

  if (!task) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-8 animate-fade-in-up">
        <div className="w-24 h-24 rounded-full bg-accent/50 flex items-center justify-center mb-8">
          <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center">
            <Check className="w-8 h-8 text-primary" />
          </div>
        </div>
        
        <h2 className="text-2xl md:text-3xl font-serif text-center text-foreground mb-3">
          Your mind is clear
        </h2>
        <p className="text-muted-foreground text-center max-w-sm mb-8">
          No active task right now. Take a breath, or add something from your inbox.
        </p>
        
        <Button 
          variant="zen-primary" 
          size="lg"
          onClick={() => {
            play('add');
            onAddTask();
          }}
          className="gap-2"
        >
          <Plus className="w-5 h-5" />
          Add a focus task
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center py-8 px-4 md:px-8 animate-fade-in-up">
      {/* Timer */}
      <CircularTimer 
        totalMinutes={task.estimated_minutes} 
        isActive={task.is_active}
        onComplete={() => {
          toast({
            title: "Time's up!",
            description: "Great focus session. Ready to mark it complete?",
          });
        }}
      />
      
      {/* Task Card */}
      <div className="w-full max-w-lg mt-10 bg-card rounded-2xl shadow-zen-lg border border-border/50 overflow-hidden">
        {/* Main task */}
        <div className="p-6 md:p-8">
          <h1 className="text-xl md:text-2xl font-serif text-foreground leading-relaxed mb-2">
            {task.title}
          </h1>
          {task.description && (
            <p className="text-muted-foreground leading-relaxed">
              {task.description}
            </p>
          )}
        </div>

        {/* Subtasks */}
        {task.subtasks && task.subtasks.length > 0 && (
          <div className="px-6 md:px-8 pb-6 space-y-3">
            <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium mb-4">
              Micro-steps
            </p>
            {task.subtasks.map((subtask, index) => (
              <label
                key={subtask.id}
                className={`flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-zen ${
                  completedSubtasks.has(subtask.id) || subtask.is_completed
                    ? 'bg-success/10 border border-success/20'
                    : 'bg-accent/30 border border-transparent hover:bg-accent/50'
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <Checkbox
                  checked={completedSubtasks.has(subtask.id) || subtask.is_completed}
                  onCheckedChange={(checked) => handleSubtaskToggle(subtask.id, checked as boolean)}
                  className="mt-0.5 h-5 w-5 rounded-md border-2 data-[state=checked]:bg-success data-[state=checked]:border-success"
                />
                <span className={`flex-1 text-sm leading-relaxed ${
                  completedSubtasks.has(subtask.id) || subtask.is_completed
                    ? 'text-muted-foreground line-through'
                    : 'text-foreground'
                }`}>
                  {subtask.title}
                </span>
              </label>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="px-6 md:px-8 pb-6 md:pb-8 flex flex-col sm:flex-row gap-3">
          {(!task.subtasks || task.subtasks.length === 0) && (
            <Button
              variant="zen"
              className="flex-1 gap-2"
              onClick={() => {
                play('breakdown');
                onBreakItDown(task.id);
              }}
              disabled={isBreakingDown}
            >
              {isBreakingDown ? (
                <>
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  Breaking down...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Break it down
                </>
              )}
            </Button>
          )}
          
          <Button
            variant={allSubtasksComplete ? "success" : "zen-primary"}
            className="flex-1 gap-2"
            onClick={() => {
              play('complete');
              onComplete(task.id);
            }}
          >
            <Check className="w-4 h-4" />
            {allSubtasksComplete ? "Complete task" : "Mark complete"}
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
