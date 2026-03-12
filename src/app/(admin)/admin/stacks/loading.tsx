import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";


export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Stacks</h1>
        <Button disabled>
          <Plus className="mr-2 h-4 w-4" /> New Stack
        </Button>
      </div>
      
      <div className="w-full">
         <Skeleton className="h-10 w-full md:w-[300px]" />
      </div>

      <div className="rounded-md border">
        <div className="p-4">
            <div className="h-10 w-full bg-muted/10 mb-4 rounded-md" /> {/* Header Mock */}
            <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 py-2">
                    <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-[150px]" />
                    </div>
                    <Skeleton className="h-4 w-[150px]" />
                    <Skeleton className="h-4 w-[80px]" />
                    <Skeleton className="h-4 w-[50px]" />
                    <Skeleton className="h-4 w-[80px]" />
                    <Skeleton className="h-8 w-8 rounded-full ml-auto" />
                </div>
                ))}
            </div>
        </div>
      </div>
       <div className="flex justify-center mt-4">
            <Skeleton className="h-10 w-[300px]" />
       </div>
    </div>
  );
}
