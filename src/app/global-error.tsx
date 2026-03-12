'use client';
 
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body>
        <div className="flex flex-col items-center justify-center min-h-screen text-center space-y-6 font-sans">
            <div className="bg-red-100 p-6 rounded-full">
                <AlertTriangle className="w-16 h-16 text-red-600" />
            </div>
            
            <div className="space-y-2 max-w-md px-4">
                <h2 className="text-3xl font-bold tracking-tight text-gray-900">Critical Error</h2>
                <p className="text-gray-500">
                    A critical error occurred in the application layout.
                </p>
                {error.digest && (
                    <div className="text-xs text-gray-400 font-mono mt-4">
                        Ref: {error.digest}
                    </div>
                )}
            </div>

            <div className="flex gap-4">
                <Button onClick={() => reset()} size="lg">
                    Try Again
                </Button>
            </div>
        </div>
      </body>
    </html>
  );
}
