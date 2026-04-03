import { useState, useEffect } from "react";
import { FocusIsland } from "@/components/FocusIsland";
import { BraindumpInbox } from "@/components/BraindumpInbox";
import { SensoryControls } from "@/components/SensoryControls";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Leaf } from "lucide-react";

interface Task {
  id: string;
  title: string;
  description?: string;
  is_completed: boolean;
  is_active: boolean;
  is_subtask: boolean;
  parent_id?: string;
  estimated_minutes: number;
  subtasks?: Task[];
}

const Index = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [dopamineMode, setDopamineMode] = useState(false);
  const [isBreakingDown, setIsBreakingDown] = useState(false);
  const { toast } = useToast();

  // Demo data for preview (no auth required)
  useEffect(() => {
    // Start with demo tasks
    setTasks([
      {
        id: "demo-1",
        title: "Write project proposal",
        is_completed: false,
        is_active: true,
        is_subtask: false,
        estimated_minutes: 25,
      },
      {
        id: "demo-2",
        title: "Review meeting notes",
        is_completed: false,
        is_active: false,
        is_subtask: false,
        estimated_minutes: 15,
      },
      {
        id: "demo-3",
        title: "Schedule doctor appointment",
        is_completed: false,
        is_active: false,
        is_subtask: false,
        estimated_minutes: 5,
      },
    ]);
  }, []);

  const activeTask = tasks.find(t => t.is_active && !t.is_subtask);
  const inboxTasks = tasks.filter(t => !t.is_active && !t.is_subtask && !t.is_completed);

  const handleAddTask = (title: string) => {
    const newTask: Task = {
      id: `demo-${Date.now()}`,
      title,
      is_completed: false,
      is_active: false,
      is_subtask: false,
      estimated_minutes: 25,
    };
    setTasks(prev => [...prev, newTask]);
    toast({ title: "Task added", description: "Captured in your inbox" });
  };

  const handleSetActive = (taskId: string) => {
    setTasks(prev => prev.map(t => ({
      ...t,
      is_active: t.id === taskId,
    })));
  };

  const handleComplete = (taskId: string) => {
    setTasks(prev => {
      const updated = prev.map(t => 
        t.id === taskId ? { ...t, is_completed: true, is_active: false } : t
      );
      // Set next incomplete task as active
      const nextTask = updated.find(t => !t.is_completed && !t.is_subtask && !t.is_active);
      if (nextTask) {
        return updated.map(t => t.id === nextTask.id ? { ...t, is_active: true } : t);
      }
      return updated;
    });
    toast({ title: "Well done!", description: "Task completed" });
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const handleBreakItDown = async (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    setIsBreakingDown(true);
    try {
      // Try Supabase function first, fallback to demo data
      let microSteps: string[] = [];
      
      try {
        const response = await supabase.functions.invoke('break-it-down', {
          body: { taskTitle: task.title, taskDescription: task.description }
        });

        if (!response.error && response.data?.microSteps) {
          microSteps = response.data.microSteps;
        } else {
          throw new Error('Supabase function not available');
        }
      } catch {
        // Fallback demo data for breaking down tasks
        const demoBreakdowns: { [key: string]: string[] } = {
          "Write project proposal": [
            "Research client requirements and background",
            "Create project outline and structure",
            "Write executive summary",
            "Define project scope and deliverables",
            "Estimate timeline and budget",
            "Review and refine proposal"
          ],
          "Review meeting notes": [
            "Read through all notes carefully",
            "Highlight key decisions and action items",
            "Summarize main discussion points",
            "Send follow-up email if needed"
          ],
          "Schedule doctor appointment": [
            "Check insurance requirements",
            "Find available appointment slots",
            "Call doctor's office",
            "Add to calendar with reminders"
          ]
        };
        
        microSteps = demoBreakdowns[task.title] || [
          "Break down the task into smaller steps",
          "Identify required resources",
          "Set timeline for each step",
          "Start with the first action"
        ];
      }

      const subtasks: Task[] = microSteps.map((step: string, i: number) => ({
        id: `subtask-${Date.now()}-${i}`,
        title: step,
        is_completed: false,
        is_active: false,
        is_subtask: true,
        parent_id: taskId,
        estimated_minutes: 5,
      }));

      setTasks(prev => prev.map(t => 
        t.id === taskId ? { ...t, subtasks } : t
      ));

      toast({ title: "Broken down!", description: `Created ${subtasks.length} micro-steps` });
    } catch (error) {
      console.error('Break it down error:', error);
      toast({ 
        title: "Couldn't break it down", 
        description: "Please try again",
        variant: "destructive"
      });
    } finally {
      setIsBreakingDown(false);
    }
  };

  const handleOpenInbox = () => {
    // Inbox opens via the floating button
  };

  return (
    <div className={`min-h-screen bg-background ${dopamineMode ? 'dopamine-mode' : ''}`}>
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 flex items-center justify-between px-6 bg-background/80 backdrop-blur-sm border-b border-border/50 z-30">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
            <Leaf className="w-5 h-5 text-primary" />
          </div>
          <h1 className="font-serif text-xl text-foreground">Calm Focus</h1>
        </div>
      </header>

      {/* Sensory Controls */}
      <SensoryControls 
        dopamineMode={dopamineMode}
        onDopamineModeChange={setDopamineMode}
      />

      {/* Main content - Focus Island */}
      <main className="pt-24 pb-32 px-4 min-h-screen flex items-start justify-center">
        <div className="w-full max-w-2xl">
          <FocusIsland
            task={activeTask || null}
            onComplete={handleComplete}
            onBreakItDown={handleBreakItDown}
            onAddTask={handleOpenInbox}
            isBreakingDown={isBreakingDown}
          />
        </div>
      </main>

      {/* Braindump Inbox */}
      <BraindumpInbox
        tasks={inboxTasks}
        onAddTask={handleAddTask}
        onSetActive={handleSetActive}
        onDeleteTask={handleDeleteTask}
        inboxCount={inboxTasks.length}
      />
    </div>
  );
};

export default Index;
