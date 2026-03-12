import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StackCardProps {
  slug: string;
  name: string;
  description?: string;
  count: number;
  coverImage?: string;
  className?: string;
}

export function StackCard({ slug, name, description, count, coverImage, className }: StackCardProps) {
  return (
    <Link href={`/stack/${slug}`} className={cn("group block h-full", className)}>
      <Card className="h-full overflow-hidden transition-all duration-500 border-primary/10 bg-card/40 backdrop-blur-sm hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1 py-0 gap-0">
        <div className="aspect-video w-full overflow-hidden bg-muted/20 relative">
          {coverImage ? (
            <img
              src={coverImage}
              alt={name}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl font-bold text-muted-foreground/20">
              {name.charAt(0)}
            </div>
          )}
          <div className="absolute top-3 right-3">
             <Badge variant="secondary" className="backdrop-blur-sm bg-background/80">
                {count} Items
             </Badge>
          </div>
        </div>
        
        <CardHeader className="p-5 pb-2">
          <h3 className="font-bold text-xl tracking-tight group-hover:text-primary transition-colors">
            {name}
          </h3>
        </CardHeader>
        
        <CardContent className="p-5 pt-0">
           {description && (
             <p className="text-muted-foreground line-clamp-2 text-sm">
               {description}
             </p>
           )}
        </CardContent>
        
        <CardFooter className="p-5 pt-0 text-sm font-medium text-primary opacity-0 -translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
          View Collection →
        </CardFooter>
      </Card>
    </Link>
  );
}
