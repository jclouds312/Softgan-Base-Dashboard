import { useDashboardSummary } from "@/hooks/use-dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shell } from "@/components/layout/shell";
import { Users, Briefcase, DollarSign, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid
} from "recharts";

const mockChartData = [
  { name: "Jan", revenue: 4000 },
  { name: "Feb", revenue: 3000 },
  { name: "Mar", revenue: 5000 },
  { name: "Apr", revenue: 4500 },
  { name: "May", revenue: 7000 },
  { name: "Jun", revenue: 6500 },
  { name: "Jul", revenue: 8500 },
];

export default function Dashboard() {
  const { data: summary, isLoading } = useDashboardSummary();

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  return (
    <Shell>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-foreground">Technical Business CRM</h1>
          <p className="text-muted-foreground mt-1">Universal Version. Managed with precision and technical expertise.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <StatCard
            title="Total Customers"
            value={summary?.totalCustomers}
            icon={Users}
            isLoading={isLoading}
            trend="+12% from last month"
          />
          <StatCard
            title="Total Deals"
            value={summary?.totalDeals}
            icon={Briefcase}
            isLoading={isLoading}
            trend="+4% from last month"
          />
          <StatCard
            title="Total Revenue"
            value={summary?.totalRevenue !== undefined ? formatCurrency(summary.totalRevenue) : undefined}
            icon={DollarSign}
            isLoading={isLoading}
            trend="+24% from last month"
          />
          <StatCard
            title="Open Tasks"
            value={summary?.openTasks}
            icon={CheckCircle2}
            isLoading={isLoading}
            trend="-2% from last month"
          />
        </div>

        <Card className="border-border/50 shadow-sm glass-panel overflow-hidden">
          <CardHeader className="border-b border-border/30 bg-muted/10 pb-4">
            <CardTitle className="font-display font-semibold text-lg text-foreground">Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    tickFormatter={(val) => `$${val}`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '0.75rem',
                      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    }}
                    itemStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                    activeDot={{ r: 6, strokeWidth: 0, fill: 'hsl(var(--primary))' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </Shell>
  );
}

function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  isLoading,
  trend
}: { 
  title: string; 
  value?: string | number; 
  icon: React.ElementType;
  isLoading: boolean;
  trend?: string;
}) {
  return (
    <Card className="hover-elevate border-border/50 shadow-sm overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 relative">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="p-2 bg-primary/10 rounded-lg text-primary">
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent className="relative">
        {isLoading ? (
          <Skeleton className="h-8 w-24 mb-1" />
        ) : (
          <div className="text-2xl font-display font-bold text-foreground">
            {value !== undefined ? value : "—"}
          </div>
        )}
        {trend && (
          <p className="text-xs text-muted-foreground mt-1 font-medium">{trend}</p>
        )}
      </CardContent>
    </Card>
  );
}
