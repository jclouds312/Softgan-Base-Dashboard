import { useState } from "react";
import { useTasks, useCreateTask, useUpdateTask } from "@/hooks/use-tasks";
import { useDeals } from "@/hooks/use-deals";
import { Shell } from "@/components/layout/shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Calendar as CalendarIcon, CheckCircle2, Circle } from "lucide-react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertTaskSchema, type InsertTask, type Task } from "@shared/schema";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export default function Tasks() {
  const { data: tasks, isLoading } = useTasks();
  const updateTask = useUpdateTask();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Separate tasks into pending and completed
  const pendingTasks = tasks?.filter(t => !t.completed).sort((a, b) => {
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  }) || [];
  
  const completedTasks = tasks?.filter(t => t.completed).sort((a, b) => 
    new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  ) || [];

  const handleToggle = (task: Task) => {
    updateTask.mutate({ id: task.id, completed: !task.completed });
  };

  return (
    <Shell>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight">Tasks</h1>
            <p className="text-muted-foreground mt-1">Stay on top of your to-dos.</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-xl shadow-md shadow-primary/20 transition-all hover:shadow-lg hover:-translate-y-0.5">
                <Plus className="mr-2 h-4 w-4" /> Add Task
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] rounded-2xl">
              <DialogHeader>
                <DialogTitle className="font-display text-xl">New Task</DialogTitle>
              </DialogHeader>
              <CreateTaskForm onSuccess={() => setIsDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-6">
          <Card className="border-border/50 shadow-sm rounded-2xl overflow-hidden glass-panel">
            <div className="bg-muted/30 px-6 py-4 border-b border-border/50">
              <h3 className="font-display font-semibold text-lg flex items-center gap-2">
                Pending Tasks
                <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">{pendingTasks.length}</span>
              </h3>
            </div>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-8 text-center text-muted-foreground">Loading tasks...</div>
              ) : pendingTasks.length === 0 ? (
                <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
                  <CheckCircle2 className="w-12 h-12 text-muted-foreground/30" />
                  <p className="text-muted-foreground font-medium">All caught up! No pending tasks.</p>
                </div>
              ) : (
                <div className="divide-y divide-border/50">
                  {pendingTasks.map(task => (
                    <TaskItem key={task.id} task={task} onToggle={() => handleToggle(task)} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {completedTasks.length > 0 && (
            <Card className="border-border/50 shadow-sm rounded-2xl overflow-hidden bg-muted/10 opacity-75 transition-opacity hover:opacity-100">
              <div className="px-6 py-4 border-b border-border/50">
                <h3 className="font-display font-semibold flex items-center gap-2 text-muted-foreground">
                  Completed
                  <span className="bg-background text-muted-foreground text-xs px-2 py-0.5 rounded-full border border-border">{completedTasks.length}</span>
                </h3>
              </div>
              <CardContent className="p-0">
                <div className="divide-y divide-border/50">
                  {completedTasks.map(task => (
                    <TaskItem key={task.id} task={task} onToggle={() => handleToggle(task)} />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Shell>
  );
}

function TaskItem({ task, onToggle }: { task: Task, onToggle: () => void }) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completed;
  
  return (
    <div className={`p-4 flex items-start gap-4 transition-colors hover:bg-muted/20 ${task.completed ? 'opacity-60' : ''}`}>
      <button 
        onClick={onToggle}
        className={`mt-0.5 shrink-0 transition-colors ${task.completed ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}
      >
        {task.completed ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
      </button>
      
      <div className="flex-1 min-w-0">
        <p className={`font-medium text-[15px] ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
          {task.title}
        </p>
        
        <div className="flex items-center gap-4 mt-2 text-sm">
          {task.dueDate && (
            <div className={`flex items-center gap-1.5 ${isOverdue ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
              <CalendarIcon className="w-3.5 h-3.5" />
              {format(new Date(task.dueDate), 'MMM d, yyyy')}
              {isOverdue && " (Overdue)"}
            </div>
          )}
          
          {task.dealId && <TaskDealName id={task.dealId} completed={task.completed || false} />}
        </div>
      </div>
    </div>
  );
}

function TaskDealName({ id, completed }: { id: number, completed: boolean }) {
  const { data: deals } = useDeals();
  const deal = deals?.find(d => d.id === id);
  if (!deal) return null;
  
  return (
    <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border ${
      completed 
        ? 'bg-transparent text-muted-foreground border-border' 
        : 'bg-primary/5 text-primary border-primary/20'
    }`}>
      {deal.title}
    </div>
  );
}

function CreateTaskForm({ onSuccess }: { onSuccess: () => void }) {
  const { toast } = useToast();
  const createTask = useCreateTask();
  const { data: deals } = useDeals();
  
  const form = useForm<InsertTask>({
    resolver: zodResolver(insertTaskSchema),
    defaultValues: {
      title: "",
      dueDate: undefined,
      completed: false,
      dealId: undefined,
    },
  });

  function onSubmit(values: InsertTask) {
    createTask.mutate(values, {
      onSuccess: () => {
        toast({ title: "Task added successfully!" });
        onSuccess();
      },
      onError: (error) => {
        toast({ title: "Failed to add task", description: error.message, variant: "destructive" });
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>What needs to be done? *</FormLabel>
              <FormControl>
                <Input placeholder="Prepare proposal document..." className="rounded-xl" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="dueDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Due Date</FormLabel>
              <FormControl>
                <Input 
                  type="date" 
                  className="rounded-xl" 
                  {...field} 
                  value={field.value ? new Date(field.value).toISOString().split('T')[0] : ''} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="dealId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Related Deal (Optional)</FormLabel>
              <Select onValueChange={(val) => field.onChange(val ? Number(val) : undefined)} value={field.value?.toString()}>
                <FormControl>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select a deal..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {deals?.map(d => (
                    <SelectItem key={d.id} value={d.id.toString()}>{d.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button 
          type="submit" 
          className="w-full rounded-xl mt-2" 
          disabled={createTask.isPending}
        >
          {createTask.isPending ? "Adding..." : "Add Task"}
        </Button>
      </form>
    </Form>
  );
}
