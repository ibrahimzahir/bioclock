import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from 'next/link';
import { Plus, Edit, Trash2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deleteProject } from "@/actions/projects";

// Client component for delete button to avoid "functions cannot be passed" error if we used server action directly in onClick
import { ProjectActions } from "./_components/project-actions"; 
import { AdminPageHeader } from "@/components/admin-page-header"; 

import { SearchInput } from "@/components/search-input";
import { PaginationWithLinks } from "@/components/pagination-with-links";

interface ProjectsPageProps {
  searchParams: {
    query?: string;
    page?: string;
  };
}

export default async function ProjectsPage(props: ProjectsPageProps) {
  const searchParams = props.searchParams;
  const query = searchParams.query || "";
  const currentPage = Number(searchParams.page) || 1;
  const pageSize = 10;
  const skip = (currentPage - 1) * pageSize;

  const where = query ? {
    OR: [
        { title: { contains: query, mode: 'insensitive' as const } },
        { slug: { contains: query, mode: 'insensitive' as const } }
    ]
  } : {};

  const [projects, totalCount] = await Promise.all([
    prisma.project.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { products: true } } },
        skip,
        take: pageSize,
    }),
    prisma.project.count({ where })
  ]);

  return (
    <div className="space-y-6">
        <AdminPageHeader 
            title="Projects" 
            action={{ label: "New Project", href: "/admin/projects/new" }} 
        />
        
        <div className="w-full">
            <SearchInput placeholder="Search projects..." />
        </div>

        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Slug</TableHead>
                        <TableHead>Products</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {projects.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                                {query ? "No projects found matching your search." : "No projects found."}
                            </TableCell>
                        </TableRow>
                    ) : (
                        projects.map((project) => (
                            <TableRow key={project.id}>
                                <TableCell className="font-medium">
                                    {project.title}
                                </TableCell>
                                <TableCell className="text-muted-foreground">{project.slug}</TableCell>
                                <TableCell>{project._count.products}</TableCell>
                                <TableCell>
                                     {project.isPublished ? (
                                        <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20 dark:bg-green-500/10 dark:text-green-400 dark:ring-green-500/20">
                                            Published
                                        </span>
                                     ) : (
                                        <span className="inline-flex items-center rounded-md bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-600/20 dark:bg-yellow-400/10 dark:text-yellow-500 dark:ring-yellow-400/20">
                                            Draft
                                        </span>
                                     )}
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <ProjectActions id={project.id} />
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
        
        <PaginationWithLinks 
            page={currentPage}
            pageSize={pageSize}
            totalCount={totalCount}
        />
    </div>
  )
}
