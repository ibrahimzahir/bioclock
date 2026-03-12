'use client';

import { useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 animate-in fade-in zoom-in duration-500">
      <div className="bg-destructive/10 p-6 rounded-full">
        <AlertTriangle className="w-16 h-16 text-destructive" />
      </div>
      
      <div className="space-y-2 max-w-md">
        <h2 className="text-3xl font-bold tracking-tight">Something went wrong!</h2>
        <p className="text-muted-foreground">
            We encountered an unexpected error. Our team has been notified.
        </p>
        <div className="text-xs text-muted-foreground/50 font-mono mt-4">
            Error Code: {error.digest || "UNKNOWN"}
        </div>
      </div>

      <div className="flex gap-4">
        <Button onClick={() => reset()} size="lg" className="gap-2">
          <RotateCcw className="w-4 h-4" />
          Try Again
        </Button>
        <Button variant="outline" size="lg" onClick={() => window.location.href = '/'}>
          Go Home
        </Button>
      </div>
    </div>
  );
}
