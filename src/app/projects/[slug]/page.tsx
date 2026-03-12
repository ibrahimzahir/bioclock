import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ExternalLink, ShoppingBag } from "lucide-react";
import Link from 'next/link';

async function getProject(slug: string) {
    const project = await prisma.project.findUnique({
        where: { slug, isPublished: true },
        include: {
            products: {
                include: { product: true },
                orderBy: { product: { name: 'asc' } } // or custom order if added
            }
        }
    });
    return project;
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const project = await getProject(slug);

    if (!project) notFound();

    return (
        <article className="min-h-screen pb-20">
            {/* Hero */}
            <div className="relative h-[50vh] min-h-[400px] w-full bg-muted overflow-hidden">
                {project.coverImage && (
                    <img 
                      src={project.coverImage} 
                      alt={project.title} 
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
                
                <div className="absolute bottom-0 left-0 w-full p-6 md:p-12 lg:p-24">
                    <div className="container max-w-4xl mx-auto">
                        <Link href="/projects" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-4 transition-colors">
                            ← Back to Projects
                        </Link>
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6">
                            {project.title}
                        </h1>
                    </div>
                </div>
            </div>

            <div className="container max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-12 mt-12">
                {/* Main Content */}
                <div className="lg:col-span-8">
                     <div className="prose prose-lg dark:prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-a:text-primary prose-img:rounded-xl">
                        {/* We use dangerouslySetInnerHTML here because TipTap exports HTML. 
                            Ideally, we should sanitize this if users other than admin could post. 
                            Since it's admin-only, it's relatively safe. */}
                        <div dangerouslySetInnerHTML={{ __html: project.content }} />
                     </div>
                </div>

                {/* Sidebar: Products Used */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="sticky top-24">
                        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <ShoppingBag className="w-5 h-5" />
                            Products Used
                        </h3>
                        
                        <div className="space-y-4">
                            {project.products.length === 0 ? (
                                <p className="text-muted-foreground">No products linked to this project.</p>
                            ) : (
                                project.products.map(({ product }) => (
                                    <div key={product.id} className="flex gap-4 p-4 rounded-lg border bg-card/50 backdrop-blur-sm transition-all hover:border-primary/30 hover:shadow-sm">
                                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted border">
                                            {product.image ? (
                                                <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">IMG</div>
                                            )}
                                        </div>
                                        <div className="flex flex-col justify-between flex-1 min-w-0">
                                            <div>
                                                <h4 className="font-medium text-sm truncate" title={product.name}>{product.name}</h4>
                                                {product.price && (
                                                    <span className="text-xs text-muted-foreground">
                                                        {product.currency} {Number(product.price).toFixed(2)}
                                                    </span>
                                                )}
                                            </div>
                                            <Button size="sm" variant="secondary" className="w-full h-8 mt-2 text-xs" asChild>
                                                <a href={product.affiliateLink} target="_blank" rel="noopener noreferrer">
                                                    Check Price <ExternalLink className="ml-1.5 w-3 h-3" />
                                                </a>
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </article>
    )
}
