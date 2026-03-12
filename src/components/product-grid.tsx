import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { ExternalLink, Star } from "lucide-react";
import type { Product } from "@/types";

interface ProductGridProps {
  products: Product[];
}

export function ProductGrid({ products }: ProductGridProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product) => (
        <Card key={product.id} className="flex flex-col h-full overflow-hidden border-sidebar-border/50 group">
          <div className="aspect-square relative overflow-hidden bg-muted p-6 flex items-center justify-center">
            {/* Image Placeholder or Actual Image */}
             <div className="text-4xl font-bold opacity-10">{product.name.charAt(0)}</div>
             {/* In real app: <img src={product.image} ... /> */}
             
             {product.rating && (
               <div className="absolute top-3 right-3 bg-background/80 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold flex items-center shadow-sm">
                 <Star className="w-3 h-3 text-yellow-500 fill-yellow-500 mr-1" />
                 {product.rating}
               </div>
             )}
          </div>
          
          <CardHeader className="p-5 pb-2">
            <div className="flex justify-between items-start mb-1">
              <Badge variant="outline" className="text-xs font-normal opacity-70">
                {product.category || "Gear"}
              </Badge>
              {product.price && (
                <span className="text-sm font-semibold text-muted-foreground">
                  ${product.price}
                </span>
              )}
            </div>
            <h3 className="font-bold text-lg leading-tight">{product.name}</h3>
          </CardHeader>
          
          <CardContent className="p-5 pt-2 flex-grow">
            <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
              {product.description}
            </p>
            {product.myReview && (
              <div className="mt-3 p-3 bg-sidebar-accent/50 rounded-lg text-xs italic border border-sidebar-border">
                " {product.myReview} "
              </div>
            )}
          </CardContent>
          
          <CardFooter className="p-5 pt-0">
            <Button className="w-full gap-2 transition-all group-hover:bg-primary/90" asChild>
              <a href={product.affiliateLink} target="_blank" rel="noopener noreferrer">
                Get it now
                <ExternalLink className="w-3 h-3 opacity-50" />
              </a>
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
