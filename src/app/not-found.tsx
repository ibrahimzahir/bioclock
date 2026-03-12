import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 animate-in fade-in zoom-in duration-500">
      <div className="bg-muted p-6 rounded-full">
        <FileQuestion className="w-16 h-16 text-muted-foreground" />
      </div>
      
      <div className="space-y-2 max-w-md">
        <h2 className="text-3xl font-bold tracking-tight">Page Not Found</h2>
        <p className="text-muted-foreground">
            The stack you are looking for has either been moved, deleted, or never existed.
        </p>
      </div>

      <div className="flex gap-4">
        <Button asChild size="lg">
          <Link href="/">Browse Stacks</Link>
        </Button>
      </div>
    </div>
  );
}
