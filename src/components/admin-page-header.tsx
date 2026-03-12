import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";

interface AdminPageHeaderProps {
  title: string;
  description?: string;
  action?: {
    label: string;
    href: string;
    icon?: ReactNode;
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
    className?: string;
  };
  children?: ReactNode;
}

export function AdminPageHeader({ title, description, action, children }: AdminPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0 pb-6 border-b mb-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </div>
      <div className="flex items-center gap-2">
        {children}
        {action && (
           <Button asChild variant={action.variant || "default"} className={action.className}>
            <Link href={action.href}>
                {action.icon ? action.icon : <Plus className="mr-2 h-4 w-4" />} 
                {action.label}
            </Link>
           </Button>
        )}
      </div>
    </div>
  );
}
