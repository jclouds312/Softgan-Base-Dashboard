import { useState } from "react";
import { useDeals, useCreateDeal, useUpdateDeal } from "@/hooks/use-deals";
import { useCustomers } from "@/hooks/use-customers";
import { Shell } from "@/components/layout/shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, MoreVertical, DollarSign, GripVertical } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDealSchema, type InsertDeal, type Deal } from "@shared/schema";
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

const STAGES = [
  { id: 'lead', label: 'Lead', color: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
  { id: 'proposal', label: 'Proposal', color: 'bg-blue-200 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300' },
  { id: 'negotiation', label: 'Negotiation', color: 'bg-amber-200 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300' },
  { id: 'won', label: 'Won', color: 'bg-emerald-200 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300' },
  { id: 'lost', label: 'Lost', color: 'bg-rose-200 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300' },
] as const;

export default function Deals() {
  const { data: deals, isLoading } = useDeals();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const formatCurrency = (val: number | string) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Number(val));

  return (
    <Shell>
      <div className="space-y-8 h-[calc(100vh-8rem)] flex flex-col">
        <div className="flex justify-between items-center shrink-0">
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight">Deals Pipeline</h1>
            <p className="text-muted-foreground mt-1">Track and manage your sales opportunities.</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-xl shadow-md shadow-primary/20 transition-all hover:shadow-lg hover:-translate-y-0.5">
                <Plus className="mr-2 h-4 w-4" /> New Deal
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] rounded-2xl">
              <DialogHeader>
                <DialogTitle className="font-display text-xl">Create New Deal</DialogTitle>
              </DialogHeader>
              <CreateDealForm onSuccess={() => setIsDialogOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex-1 overflow-x-auto pb-4">
          <div className="flex gap-4 h-full min-w-[1000px]">
            {STAGES.map((stage) => {
              const columnDeals = deals?.filter(d => d.stage === stage.id) || [];
              const columnTotal = columnDeals.reduce((sum, d) => sum + Number(d.value), 0);

              return (
                <div key={stage.id} className="flex-1 flex flex-col bg-muted/30 rounded-2xl border border-border/50 overflow-hidden w-[280px] shrink-0">
                  <div className="p-3 border-b border-border/50 bg-background/50 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-md ${stage.color}`}>
                        {stage.label}
                      </span>
                      <span className="text-xs text-muted-foreground font-medium">{columnDeals.length}</span>
                    </div>
                    <span className="text-sm font-semibold text-foreground">
                      {formatCurrency(columnTotal)}
                    </span>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-3 space-y-3 kanban-col-scroll">
                    {isLoading ? (
                      <div className="text-sm text-center text-muted-foreground mt-4">Loading...</div>
                    ) : (
                      columnDeals.map(deal => (
                        <DealCard key={deal.id} deal={deal} formatCurrency={formatCurrency} />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Shell>
  );
}

function DealCard({ deal, formatCurrency }: { deal: Deal, formatCurrency: (v: number|string) => string }) {
  const updateDeal = useUpdateDeal();
  const { toast } = useToast();

  const handleStageChange = (newStage: string) => {
    updateDeal.mutate({ id: deal.id, stage: newStage as any }, {
      onSuccess: () => toast({ title: "Deal stage updated!" })
    });
  };

  return (
    <Card className="hover-elevate cursor-grab border border-border/80 shadow-sm group">
      <CardContent className="p-4 relative">
        <div className="flex justify-between items-start mb-2">
          <h4 className="font-semibold text-sm text-foreground line-clamp-2 pr-6">{deal.title}</h4>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6 absolute top-3 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Move to stage...</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {STAGES.map(s => (
                <DropdownMenuItem 
                  key={s.id} 
                  onClick={() => handleStageChange(s.id)}
                  disabled={s.id === deal.stage || updateDeal.isPending}
                  className="cursor-pointer"
                >
                  <div className={`w-2 h-2 rounded-full mr-2 ${s.color.split(' ')[0]}`} />
                  {s.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <div className="flex items-center gap-1.5 text-primary font-bold text-sm bg-primary/5 w-fit px-2 py-1 rounded-md mb-3">
          <DollarSign className="w-3.5 h-3.5" />
          {formatCurrency(deal.value)}
        </div>
        
        {deal.customerId && <CustomerName id={deal.customerId} />}
      </CardContent>
    </Card>
  );
}

// Separate component to fetch and display customer name without blocking UI
function CustomerName({ id }: { id: number }) {
  const { data: customers } = useCustomers();
  const customer = customers?.find(c => c.id === id);
  if (!customer) return null;
  
  return (
    <div className="flex items-center gap-2 pt-3 border-t border-border/50 text-xs text-muted-foreground font-medium">
      <div className="w-5 h-5 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center text-[10px]">
        {customer.name.charAt(0)}
      </div>
      <span className="truncate">{customer.name}</span>
    </div>
  );
}

function CreateDealForm({ onSuccess }: { onSuccess: () => void }) {
  const { toast } = useToast();
  const createDeal = useCreateDeal();
  const { data: customers } = useCustomers();
  
  const form = useForm<InsertDeal>({
    resolver: zodResolver(insertDealSchema),
    defaultValues: {
      title: "",
      value: 0,
      stage: "lead",
      customerId: undefined,
    },
  });

  function onSubmit(values: InsertDeal) {
    createDeal.mutate(values, {
      onSuccess: () => {
        toast({ title: "Deal created successfully!" });
        onSuccess();
      },
      onError: (error) => {
        toast({ title: "Failed to create deal", description: error.message, variant: "destructive" });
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
              <FormLabel>Deal Title *</FormLabel>
              <FormControl>
                <Input placeholder="Website Redesign" className="rounded-xl" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="value"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Value ($) *</FormLabel>
                <FormControl>
                  <Input type="number" min="0" step="100" className="rounded-xl" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="stage"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Initial Stage</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder="Select stage" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {STAGES.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="customerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Associated Customer</FormLabel>
              <Select onValueChange={(val) => field.onChange(val ? Number(val) : undefined)} value={field.value?.toString()}>
                <FormControl>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select a customer..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {customers?.map(c => (
                    <SelectItem key={c.id} value={c.id.toString()}>{c.name} {c.company ? `(${c.company})` : ''}</SelectItem>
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
          disabled={createDeal.isPending}
        >
          {createDeal.isPending ? "Creating..." : "Create Deal"}
        </Button>
      </form>
    </Form>
  );
}
