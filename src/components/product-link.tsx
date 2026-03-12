'use client';

import { trackClick } from "@/actions/analytics";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import { ReactNode } from "react";

interface Props {
  productId: string;
  stackId?: string;
  href: string;
  children?: ReactNode;
  className?: string; 
}

export function ProductLink({ productId, stackId, href, children, className }: Props) {
  return (
    <Button 
        asChild 
        size="lg" 
        className={`w-full md:w-auto rounded-full font-semibold ${className}`}
        onClick={() => trackClick(productId, stackId)}
    >
        <a href={href} target="_blank" rel="noopener noreferrer">
            {children || <>Get this <ExternalLink className="ml-2 h-4 w-4" /></>}
        </a>
    </Button>
  );
}
