import { useState } from "react";
import { X, Plus, Inbox, ArrowRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSound } from "@/utils/audio";

interface Task {
  id: string;
  title: string;
  is_completed: boolean;
  is_active: boolean;
}

interface BraindumpInboxProps {
  tasks: Task[];
  onAddTask: (title: string) => void;
  onSetActive: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  inboxCount: number;
}

export function BraindumpInbox({ 
  tasks, 
  onAddTask, 
  onSetActive,
  onDeleteTask,
  inboxCount 
}: BraindumpInboxProps) {
  const [newTask, setNewTask] = useState("");
  const [open, setOpen] = useState(false);
  const { play } = useSound();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTask.trim()) {
      play('add');
      onAddTask(newTask.trim());
      setNewTask("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button 
          variant="zen" 
          size="lg"
          className="fixed bottom-6 right-6 rounded-full shadow-zen-lg gap-2 z-50"
        >
          <Inbox className="w-5 h-5" />
          <span className="hidden sm:inline">Inbox</span>
          {inboxCount > 0 && (
            <span className="bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
              {inboxCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      
      <SheetContent className="w-full sm:max-w-md bg-card border-l border-border">
        <SheetHeader className="pb-6">
          <SheetTitle className="font-serif text-2xl text-foreground flex items-center gap-3">
            <Inbox className="w-6 h-6 text-primary" />
            Braindump Inbox
          </SheetTitle>
          <p className="text-sm text-muted-foreground">
            Capture thoughts quickly. Move them to focus when ready.
          </p>
        </SheetHeader>

        {/* Quick add form */}
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="flex gap-2">
            <Input
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="What's on your mind?"
              className="flex-1 h-12 rounded-xl bg-background border-border focus:border-primary"
            />
            <Button 
              type="submit" 
              variant="zen-primary" 
              size="icon-lg"
              disabled={!newTask.trim()}
            >
              <Plus className="w-5 h-5" />
            </Button>
          </div>
        </form>

        {/* Task list */}
        <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-280px)]">
          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-accent/50 flex items-center justify-center mx-auto mb-4">
                <Inbox className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">
                Your inbox is empty
              </p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                Capture tasks as they come to mind
              </p>
            </div>
          ) : (
            tasks.map((task, index) => (
              <div
                key={task.id}
                className="group flex items-center gap-3 p-4 rounded-xl bg-accent/30 hover:bg-accent/50 transition-zen animate-fade-in-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <span className="flex-1 text-foreground leading-relaxed">
                  {task.title}
                </span>
                
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => {
                      play('click');
                      onDeleteTask(task.id);
                    }}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  
                  <Button
                    variant="zen-primary"
                    size="sm"
                    onClick={() => {
                      play('notification');
                      onSetActive(task.id);
                      setOpen(false);
                    }}
                    className="gap-1"
                  >
                    Focus
                    <ArrowRight className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
