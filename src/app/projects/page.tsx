import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { prisma } from "@/lib/prisma";

async function getPublishedProjects() {
  return await prisma.project.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { products: true } } }
  });
}

export default async function ProjectsIndexPage() {
  const projects = await getPublishedProjects();

  return (
    <div className="space-y-24 pb-20">
      <section className="container max-w-7xl mx-auto px-4 pt-24">
        <h1 className="text-4xl font-bold tracking-tight mb-4">Projects & Articles</h1>
        <p className="text-xl text-muted-foreground mb-12">
            Documenting my hardware builds, coding experiments, and the tools behind them.
        </p>
        
        {projects.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
             <p>No projects published yet. Check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project) => (
                <Link key={project.id} href={`/projects/${project.slug}`} className="group block h-full">
                    <Card className="h-full overflow-hidden transition-all duration-300 border-primary/10 hover:border-primary/30 hover:shadow-xl hover:-translate-y-1">
                        <div className="aspect-video w-full overflow-hidden bg-muted relative">
                           {project.coverImage ? (
                                <img
                                    src={project.coverImage}
                                    alt={project.title}
                                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                           ) : (
                                <div className="flex h-full items-center justify-center bg-muted/50">
                                    <span className="text-4xl text-muted-foreground/30">
                                        {project.title.charAt(0)}
                                    </span>
                                </div>
                           )}
                           <div className="absolute top-3 right-3">
                                <Badge variant="secondary" className="backdrop-blur-sm bg-background/80">
                                    {project._count.products} Products
                                </Badge>
                           </div>
                        </div>
                        <CardHeader className="p-6 pb-2">
                             <h3 className="font-bold text-xl tracking-tight leading-snug group-hover:text-primary transition-colors">
                                {project.title}
                            </h3>
                        </CardHeader>
                        <CardContent className="p-6 pt-2">
                             <p className="text-muted-foreground line-clamp-3 text-sm">
                                {project.excerpt || "Read more about this project..."}
                            </p>
                        </CardContent>
                        <CardFooter className="p-6 pt-0 text-primary text-sm font-medium flex items-center gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                            Read Article →
                        </CardFooter>
                    </Card>
                </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
