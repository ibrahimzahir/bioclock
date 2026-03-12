import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, ArrowLeft } from "lucide-react";
import Link from "next/link";

async function getToolsByCategory() {
  return await prisma.toolCategory.findMany({
    where: {
      tools: {
        some: { isPublished: true }
      }
    },
    orderBy: { order: 'asc' },
    include: {
      tools: {
        where: { isPublished: true },
        orderBy: { name: 'asc' },
        include: {
          tags: {
            include: { tag: true }
          }
        }
      }
    }
  });
}

async function getAllTags() {
  return await prisma.toolTag.findMany({
    where: {
      tools: {
        some: {
          tool: { isPublished: true }
        }
      }
    },
    orderBy: { name: 'asc' }
  });
}

export default async function ToolsPage() {
  const [categories, tags] = await Promise.all([
    getToolsByCategory(),
    getAllTags()
  ]);

  const totalTools = categories.reduce((sum, cat) => sum + cat.tools.length, 0);

  return (
    <div className="container max-w-7xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-12">
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>
        <h1 className="text-4xl font-bold tracking-tight mb-4">Popular Tools</h1>
        <p className="text-xl text-muted-foreground max-w-2xl">
          A curated collection of {totalTools} developer tools, libraries, and packages 
          that I use and recommend for building modern applications.
        </p>
      </div>

      {/* Tag Cloud */}
      {tags.length > 0 && (
        <div className="mb-12">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Browse by Tag
          </h2>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge 
                key={tag.id} 
                variant="secondary" 
                className="px-3 py-1 cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                {tag.name}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Tools by Category */}
      <div className="space-y-16">
        {categories.map((category) => (
          <section key={category.id}>
            <div className="flex items-center gap-4 mb-8">
              <h2 className="text-2xl font-bold">{category.name}</h2>
              <div className="flex-1 h-px bg-border" />
              <span className="text-sm text-muted-foreground">
                {category.tools.length} tools
              </span>
            </div>
            
            {category.description && (
              <p className="text-muted-foreground mb-6">{category.description}</p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.tools.map((tool) => (
                <Link
                  key={tool.id}
                  href={`/tools/${tool.slug}`}
                  className="group flex flex-col p-6 rounded-xl border bg-card hover:border-primary/50 hover:shadow-lg transition-all duration-200"
                >
                  <div className="flex items-start gap-4 mb-4">
                    {tool.image ? (
                      <img
                        src={tool.image}
                        alt={tool.name}
                        className="w-14 h-14 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary text-xl font-bold">
                        {tool.name.charAt(0)}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
                        {tool.name}
                      </h3>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {tool.tags.slice(0, 3).map((t) => (
                          <Badge key={t.tag.id} variant="secondary" className="text-xs">
                            {t.tag.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    {tool.websiteUrl && (
                      <ExternalLink className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                    )}
                  </div>
                  
                  <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
                    {tool.description.replace(/<[^>]*>/g, '').substring(0, 120)}...
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      {categories.length === 0 && (
        <div className="text-center py-20 text-muted-foreground">
          <p>No tools have been published yet. Check back soon!</p>
        </div>
      )}
    </div>
  );
}
