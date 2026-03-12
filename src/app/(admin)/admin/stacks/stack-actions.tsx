"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Edit, MoreHorizontal, Trash, Copy } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { deleteStack } from "@/actions/stacks";
import { useTransition } from "react";

interface StackActionsProps {
  stackId: string;
}

export function StackActions({ stackId }: StackActionsProps) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!confirm("Are you sure you want to delete this stack?")) return;

    startTransition(async () => {
      try {
        await deleteStack(stackId);
        toast.success("Stack deleted successfully");
      } catch (error) {
        toast.error("Failed to delete stack");
        console.error(error);
      }
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem
          onClick={() => {
            navigator.clipboard.writeText(stackId);
            toast.success("Stack ID copied to clipboard");
          }}
        >
          <Copy className="mr-2 h-4 w-4" />
          Copy ID
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        
        <DropdownMenuItem asChild>
          <Link href={`/admin/stacks/${stackId}`}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Link>
        </DropdownMenuItem>
        
        <DropdownMenuItem 
            className="text-destructive focus:text-destructive"
            onClick={handleDelete}
            disabled={isPending}
        >
          <Trash className="mr-2 h-4 w-4" />
          {isPending ? "Deleting..." : "Delete"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
