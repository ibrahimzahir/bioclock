import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Check, Tag } from "lucide-react";
import Link from "next/link";
import { ProductLink } from "@/components/product-link";
import DOMPurify from "isomorphic-dompurify";

interface Props {
  params: Promise<{ slug: string }>;
}

async function getStack(slug: string) {
  return await prisma.stack.findUnique({
    where: { slug, isPublished: true },
    include: {
      products: {
        include: { product: true },
        orderBy: { order: 'asc' }
      },
      user: true,
    }
  });
}

function sanitizeHtml(html: string | null | undefined): string {
  if (!html) return '';
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'a', 'blockquote'],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'class'],
  });
}

// Parse specification text into key-value pairs for table display
function parseSpecifications(specText: string | null | undefined): { key: string; value: string }[] {
  if (!specText) return [];
  
  // Try to parse as JSON first (new format from SpecificationInput)
  try {
    const parsed = JSON.parse(specText);
    if (Array.isArray(parsed)) {
      return parsed.filter((item: { key?: string; value?: string }) => 
        item.key && item.value && item.key.trim() && item.value.trim()
      ).map((item: { key: string; value: string }) => ({
        key: item.key.trim(),
        value: item.value.trim()
      }));
    }
  } catch {
    // Not JSON, try legacy text parsing
  }
  
  // Legacy: Remove HTML tags for parsing
  const plainText = specText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  
  // Common specification patterns to look for
  const specPatterns = [
    // "Key: Value" or "Key - Value"
    /([A-Z][a-zA-Z\s&]+)[:–-]\s*([^:–-]+?)(?=(?:[A-Z][a-zA-Z\s&]+[:–-])|$)/g,
  ];
  
  const specs: { key: string; value: string }[] = [];
  const matches = plainText.matchAll(specPatterns[0]);
  
  for (const match of matches) {
    const key = match[1]?.trim();
    const value = match[2]?.trim();
    if (key && value && key.length < 50 && value.length > 0) {
      specs.push({ key, value });
    }
  }
  
  // If we found structured specs, return them
  if (specs.length >= 2) {
    return specs;
  }
  
  // Fallback: split by common delimiters and create rows
  const lines = plainText
    .split(/[.•\n]/)
    .map(s => s.trim())
    .filter(s => s.length > 10 && s.length < 200);
  
  if (lines.length > 0) {
    return lines.map((line, i) => ({ 
      key: `Feature ${i + 1}`, 
      value: line 
    }));
  }
  
  return [];
}

export default async function StackDetailPage({ params }: Props) {
  const { slug } = await params;
  const stack = await getStack(slug);

  if (!stack) {
    notFound();
  }

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* Header */}
      <header className="py-12 md:py-20 container mx-auto px-4 max-w-4xl text-center">
        <div className="mb-8 flex justify-start">
             <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center text-sm font-medium">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Stacks
             </Link>
        </div>
        
        <div className="space-y-6">
            <Badge variant="secondary" className="px-3 py-1 text-sm font-medium">
              Updated {stack.updatedAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </Badge>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-balance">
              {stack.name}
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto text-balance">
              {stack.description}
            </p>
        </div>
        
        {stack.content && (
            <div 
              className="mt-12 text-left max-w-3xl mx-auto prose prose-gray dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(stack.content) }} 
            />
        )}
      </header>
      
      {/* Curator Guide List */}
       <main className="container mx-auto px-4 max-w-4xl space-y-16 md:space-y-24">
           {stack.products.map(({ product }, index) => {
               const hasDiscount = product.salePrice && product.originalPrice && Number(product.salePrice) < Number(product.originalPrice);
               const displayPrice = product.salePrice ?? product.originalPrice;
               
               return (
               <article key={product.id} className="group relative flex flex-col md:flex-row gap-8 md:gap-12 items-start border-b border-border/40 pb-16 md:pb-24 last:border-0">
                    
                    {/* Visual / Action Column (Left) */}
                    <div className="flex-shrink-0 w-full md:w-56 flex flex-col gap-6">
                        <div className="aspect-square relative overflow-hidden rounded-2xl border bg-muted/30 shadow-sm">
                            {product.isPromotion && (
                                <Badge className="absolute top-2 left-2 z-10 bg-red-500 hover:bg-red-600">
                                    <Tag className="w-3 h-3 mr-1" /> Sale
                                </Badge>
                            )}
                            {product.image ? (
                                 /* eslint-disable-next-line @next/next/no-img-element */
                                 <img 
                                   src={product.image} 
                                   alt={product.name} 
                                   className="object-cover w-full h-full transform transition-transform duration-500 group-hover:scale-105" 
                                 />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-muted-foreground font-medium bg-muted">No Image</div>
                            )}
                        </div>
                        
                        <div className="space-y-3 text-center md:text-left">
                            {/* Pricing */}
                            {Number(displayPrice ?? 0) > 0 && (
                                <div className="flex items-center gap-2 justify-center md:justify-start">
                                    {hasDiscount && (
                                        <span className="text-sm text-muted-foreground line-through">
                                            {product.currency} {Number(product.originalPrice).toFixed(2)}
                                        </span>
                                    )}
                                    <span className={`text-lg font-bold ${hasDiscount ? 'text-red-500' : 'text-foreground'}`}>
                                       {product.currency} {Number(displayPrice).toFixed(2)}
                                    </span>
                                </div>
                            )}
                            
                            {/* Variant */}
                            {product.variant && (
                                <p className="text-xs text-muted-foreground">{product.variant}</p>
                            )}
                            
                            <ProductLink 
                                productId={product.id} 
                                stackId={stack.id} 
                                href={product.affiliateLink}
                                className="w-full shadow-md shadow-primary/10 hover:shadow-primary/20 transition-all"
                            />
                        </div>
                    </div>

                    {/* Editorial Column (Right) */}
                    <div className="flex-1 space-y-6 pt-2">
                        <div className="flex items-start gap-4">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold mt-1">
                                {index + 1}
                            </span>
                            <h2 className="text-3xl font-bold tracking-tight text-foreground">
                                {product.name}
                            </h2>
                        </div>

                        {/* "Why I use it" / Content */}
                        <div className="prose prose-gray dark:prose-invert max-w-none">
                            {product.myReview ? (
                                <div 
                                  className="text-lg leading-relaxed text-foreground/90"
                                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(product.myReview) }}
                                />
                            ) : (
                                <div 
                                  className="text-lg leading-relaxed text-foreground/90"
                                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(product.description) }}
                                />
                            )}
                        </div>

                        {/* Specifications - Apple-style Table */}
                        {product.specification && (() => {
                            const specs = parseSpecifications(product.specification);
                            if (specs.length === 0) return null;
                            
                            return (
                                <details className="mt-4 group/specs">
                                    <summary className="flex items-center gap-2 cursor-pointer p-3 rounded-lg bg-muted/50 border hover:bg-muted/70 transition-colors list-none">
                                        <svg className="w-4 h-4 transition-transform group-open/specs:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                        <span className="text-sm font-semibold text-foreground">View Specifications</span>
                                        <Badge variant="outline" className="ml-auto text-xs">{specs.length} specs</Badge>
                                    </summary>
                                    <div className="mt-3 rounded-lg border overflow-hidden">
                                        <table className="w-full text-sm">
                                            <tbody>
                                                {specs.map((spec, i) => (
                                                    <tr 
                                                        key={i} 
                                                        className={`${i % 2 === 0 ? 'bg-muted/30' : 'bg-background'} border-b last:border-0`}
                                                    >
                                                        <td className="py-3 px-4 font-medium text-foreground w-1/3 align-top">
                                                            {spec.key}
                                                        </td>
                                                        <td className="py-3 px-4 text-muted-foreground">
                                                            {spec.value}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </details>
                            );
                        })()}

                        {/* Pros / Highlights */}
                        {product.pros && product.pros.length > 0 && (
                            <div className="mt-6 bg-secondary/30 rounded-xl p-6 border border-border/50">
                                <h4 className="text-sm font-semibold text-primary mb-4 uppercase tracking-wider flex items-center">
                                    <Check className="w-4 h-4 mr-2" /> Why I use this
                                </h4>
                                <ul className="grid grid-cols-1 gap-3">
                                    {product.pros.map((pro, i) => (
                                        <li key={i} className="flex items-start gap-3 text-base text-foreground/90">
                                            <span className="h-1.5 w-1.5 rounded-full bg-primary mt-2.5 shrink-0" />
                                            <span>{pro}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        
                         {/* Fallback description if myReview exists (Context) */}
                         {product.myReview && (
                             <div className="text-sm text-muted-foreground mt-6 pt-6 border-t border-border/40">
                                 <p className="italic">Product Description:</p>
                                 <div 
                                   className="mt-1"
                                   dangerouslySetInnerHTML={{ __html: sanitizeHtml(product.description) }}
                                 />
                             </div>
                         )}
                    </div>
               </article>
               );
           })}
           
           {stack.products.length === 0 && (
               <div className="text-center py-20 text-muted-foreground">
                   No products in this stack yet.
               </div>
           )}
       </main>
    </div>
  );
}
