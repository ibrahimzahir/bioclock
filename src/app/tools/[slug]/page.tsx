import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ExternalLink, FileText, Globe } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import DOMPurify from "isomorphic-dompurify";

interface ToolDetailPageProps {
  params: Promise<{ slug: string }>;
}

async function getToolBySlug(slug: string) {
  return await prisma.tool.findUnique({
    where: { slug, isPublished: true },
    include: {
      category: true,
      tags: {
        include: { tag: true }
      }
    }
  });
}

async function getRelatedTools(categoryId: string, currentToolId: string) {
  return await prisma.tool.findMany({
    where: {
      categoryId,
      isPublished: true,
      id: { not: currentToolId }
    },
    take: 4,
    include: {
      tags: {
        include: { tag: true }
      }
    }
  });
}

export default async function ToolDetailPage({ params }: ToolDetailPageProps) {
  const { slug } = await params;
  const tool = await getToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  const relatedTools = await getRelatedTools(tool.categoryId, tool.id);

  return (
    <div className="container max-w-5xl mx-auto px-4 py-12">
      {/* Breadcrumb */}
      <div className="mb-8">
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/tools">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Tools
          </Link>
        </Button>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row gap-6 mb-12">
        {tool.image ? (
          <img
            src={tool.image}
            alt={tool.name}
            className="w-24 h-24 rounded-2xl object-cover"
          />
        ) : (
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-primary text-3xl font-bold">
            {tool.name.charAt(0)}
          </div>
        )}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline">{tool.category.name}</Badge>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">
            {tool.title || tool.name}
          </h1>
          <div className="flex flex-wrap gap-2 mb-4">
            {tool.tags.map((t) => (
              <Badge key={t.tag.id} variant="secondary">
                {t.tag.name}
              </Badge>
            ))}
          </div>
          <div className="flex gap-3">
            {tool.websiteUrl && (
              <Button asChild>
                <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer">
                  <Globe className="mr-2 h-4 w-4" />
                  Website
                </a>
              </Button>
            )}
            {tool.docsUrl && (
              <Button variant="outline" asChild>
                <a href={tool.docsUrl} target="_blank" rel="noopener noreferrer">
                  <FileText className="mr-2 h-4 w-4" />
                  Documentation
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-12">
        {/* Description */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">About</h2>
          <div
            className="prose prose-lg dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(tool.description)
            }}
          />
        </section>

        {/* Usage */}
        {tool.usage && (
          <section>
            <h2 className="text-2xl font-semibold mb-4">How to Use</h2>
            <div
              className="prose prose-lg dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(tool.usage)
              }}
            />
          </section>
        )}

        {/* Advantages */}
        {tool.advantages && (
          <section>
            <h2 className="text-2xl font-semibold mb-4">Advantages</h2>
            <div
              className="prose prose-lg dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(tool.advantages)
              }}
            />
          </section>
        )}
      </div>

      {/* Related Tools */}
      {relatedTools.length > 0 && (
        <section className="mt-16 pt-12 border-t">
          <h2 className="text-2xl font-semibold mb-6">
            More in {tool.category.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedTools.map((relatedTool) => (
              <Link
                key={relatedTool.id}
                href={`/tools/${relatedTool.slug}`}
                className="group flex flex-col p-4 rounded-xl border bg-card hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  {relatedTool.image ? (
                    <img
                      src={relatedTool.image}
                      alt={relatedTool.name}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {relatedTool.name.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium group-hover:text-primary transition-colors truncate">
                      {relatedTool.name}
                    </h3>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {relatedTool.tags.slice(0, 2).map((t) => (
                        <Badge key={t.tag.id} variant="secondary" className="text-xs">
                          {t.tag.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
