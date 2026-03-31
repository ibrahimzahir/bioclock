import { StackCard } from "@/components/stack-card";
import { ProjectCard } from "@/components/project-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Terminal, ExternalLink } from "lucide-react";
import Link from "next/link";

import { prisma } from "@/lib/prisma";

async function getProjects() {
  return await prisma.project.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: 'desc' },
    take: 4
  });
}

async function getPersonalStacks() {
  return await prisma.stack.findMany({
    where: { isPublished: true, type: 'PERSONAL' },
    include: {
        products: {
            include: { product: true }
        }
    },
    orderBy: { createdAt: 'desc' },
    take: 4
  });
}

async function getCuratedStacks() {
  return await prisma.stack.findMany({
    where: { isPublished: true, type: 'CURATED' },
    include: {
        products: {
            include: { product: true }
        }
    },
    orderBy: { createdAt: 'desc' },
    take: 4
  });
}

async function getPopularTools() {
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
        take: 4,
        include: {
          tags: {
            include: { tag: true }
          }
        }
      }
    }
  });
}

export default async function Home() {
  const [projects, personalStacks, curatedStacks, toolsByCategory] = await Promise.all([
    getProjects(),
    getPersonalStacks(),
    getCuratedStacks(),
    getPopularTools()
  ]);

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex flex-col items-center justify-center pt-20 pb-16 text-center overflow-hidden">
        {/* Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 rounded-full blur-[100px] -z-10 opacity-30 animate-pulse-slow pointer-events-none" />
        
        <div className="space-y-8 max-w-4xl mx-auto px-4 relative z-10">
          <div className="flex justify-center">
             <Badge variant="secondary" className="px-4 py-1.5 rounded-full text-sm font-medium border-primary/20 bg-primary/5 text-primary animate-in fade-in zoom-in duration-700">
               <Terminal className="w-3 h-3 mr-2" />
               Current Config: 2026.1
             </Badge>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
            Where Tooling Meets <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-purple-400 to-primary/50">
              Craftsmanship.
            </span>
          </h1>
          
          <p className="mx-auto max-w-2xl text-muted-foreground text-xl md:text-2xl leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            A curated, living archive of the hardware, software, and tools I use to build software. 
            All rigorously tested and validated by <b>actually shipping</b>.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-in fade-in slide-in-from-bottom-10 duration-700 delay-300">
            <Button size="lg" className="px-8 rounded-full group" asChild>
              <Link href="/stacks">
                Browse Stacks
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" className="px-8 rounded-full" asChild>
              <Link href="/tools">
                 View All Tools
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* My Stacks Grid */}
      <section className="container max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
          <h2 className="text-3xl font-bold tracking-tight">My Stacks</h2>
          <Button variant="ghost" asChild className="group">
            <Link href="/stacks">
              View all
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
        </div>
        
        {personalStacks.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
             <p>No stacks found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {personalStacks.map((stack) => (
               <StackCard 
                 key={stack.id}
                 slug={stack.slug}
                 name={stack.name}
                 description={stack.description || ""}
                 count={stack.products.length}
                 coverImage={stack.coverImage || "/placeholder.jpg"}
                 className="h-full"
               />
            ))}
          </div>
        )}
      </section>

      {/* Other People Stack Grid */}
      <section className="container max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
          <h2 className="text-3xl font-bold tracking-tight">Other People Stack</h2>
          <Button variant="ghost" asChild className="group">
            <Link href="/stacks?type=curated">
              View all
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
        </div>
        
        {curatedStacks.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
             <p>No curated stacks found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {curatedStacks.map((stack) => (
               <StackCard 
                 key={stack.id}
                 slug={stack.slug}
                 name={stack.name}
                 description={stack.description || ""}
                 count={stack.products.length}
                 coverImage={stack.coverImage || "/placeholder.jpg"}
                 className="h-full"
               />
            ))}
          </div>
        )}
      </section>

      {/* Popular Tools Section */}
      <section className="container max-w-7xl mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Popular Tools</h2>
            <p className="text-muted-foreground mt-1">Developer tools, libraries, and packages I recommend</p>
          </div>
          <Button variant="ghost" asChild className="group">
            <Link href="/tools">
              View all
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
        </div>
        
        {toolsByCategory.length === 0 ? (
          <div className="text-center py-10 text-muted-foreground">
             <p>No tools found yet.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {toolsByCategory.map((category) => (
              <div key={category.id}>
                <div className="flex items-center gap-3 mb-6">
                  <h3 className="text-xl font-semibold">{category.name}</h3>
                  <div className="flex-1 h-px bg-border" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {category.tools.map((tool) => (
                    <Link
                      key={tool.id}
                      href={`/tools/${tool.slug}`}
                      className="group relative flex flex-col p-4 rounded-xl border bg-card hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        {tool.image ? (
                          <img
                            src={tool.image}
                            alt={tool.name}
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold">
                            {tool.name.charAt(0)}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium group-hover:text-primary transition-colors truncate">
                            {tool.name}
                          </h4>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {tool.tags.slice(0, 2).map((t) => (
                              <Badge key={t.tag.id} variant="secondary" className="text-xs">
                                {t.tag.name}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                      {tool.websiteUrl && (
                        <ExternalLink className="absolute top-4 right-4 h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* About MyStack - SEO / AdSense Content Buffer */}
      <section className="container max-w-4xl mx-auto px-4 py-16 border-t mt-12">
        <div className="prose prose-slate dark:prose-invert mx-auto">
          <h2 className="text-3xl font-bold mb-6 text-center">About MyStack</h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p>
              MyStack is a comprehensive platform designed by developers, for developers, to discover, share, and track the tools that power the modern web. In an ecosystem overflowing with frameworks, libraries, and utilities, finding the right tool for the job can be overwhelming. MyStack simplifies this process by allowing individuals and teams to curate personalized "stacks" of their favorite technologies.
            </p>
            <p>
              Whether you are an experienced software engineer looking to optimize your local development environment or a beginner trying to understand the difference between React and Vue, our curated lists and community-driven recommendations provide clarity. We believe that sharing the tools we use not only helps others learn but also fosters a culture of transparency and continuous improvement in the software engineering community.
            </p>
            <p>
              Beyond just tool discovery, MyStack serves as a hub for developer productivity. Our editorial content dives deep into best practices, from setting up an ergonomic desk to mastering the command line and building scalable CI/CD pipelines. We review the latest mechanical keyboard switches, compare IDE extensions, and provide actionable advice to help you write better code, faster, and with less physical strain. Join the MyStack community today to streamline your workflow and connect with developers worldwide.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
