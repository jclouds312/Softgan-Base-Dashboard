import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";

interface ShellProps {
  children: React.ReactNode;
}

export function Shell({ children }: ShellProps) {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "4rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={style}>
      <div className="flex min-h-screen w-full bg-background/50 text-foreground selection:bg-primary/20">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 flex-shrink-0 border-b border-border/50 bg-background/80 backdrop-blur-xl px-4 flex items-center justify-between sticky top-0 z-30">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="text-muted-foreground hover:text-foreground transition-colors" />
            </div>
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent shadow-sm flex items-center justify-center text-primary-foreground font-medium text-sm">
                AD
              </div>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-4 md:p-8 bg-muted/20">
            <div className="max-w-7xl mx-auto w-full animate-in fade-in duration-500 pb-20">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
