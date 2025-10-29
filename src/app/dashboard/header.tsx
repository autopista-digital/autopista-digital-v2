import Link from 'next/link';
import { Bell, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { UserNav } from '@/components/user-nav';
import { Notifications } from '@/components/notifications';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export default function DashboardHeader() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
      <div className="md:hidden">
        <SidebarTrigger />
      </div>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" asChild>
              <Link href="/dashboard">
                <LayoutDashboard />
                <span className="sr-only">Dashboard</span>
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Go to Dashboard</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <div className="w-full flex-1">
        {/* Can add breadcrumbs or search here in the future */}
      </div>
      <Notifications />
      <UserNav />
    </header>
  );
}
