import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from 'next/link';
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StackActions } from "./stack-actions";
import { SearchInput } from "@/components/search-input";
import { PaginationWithLinks } from "@/components/pagination-with-links";
import { AdminPageHeader } from "@/components/admin-page-header";

interface StacksPageProps {
  searchParams: Promise<{
    query?: string;
    page?: string;
  }>;
}

export default async function StacksPage(props: StacksPageProps) {
  const searchParams = await props.searchParams;
  const query = searchParams.query || "";
  const currentPage = Number(searchParams.page) || 1;
  const pageSize = 10;
  const skip = (currentPage - 1) * pageSize;

  const where = query ? {
    OR: [
        { name: { contains: query, mode: 'insensitive' as const } },
        { slug: { contains: query, mode: 'insensitive' as const } },
        { description: { contains: query, mode: 'insensitive' as const } }
    ]
  } : {};

  const [stacks, totalCount] = await Promise.all([
    prisma.stack.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { products: true } } },
        skip,
        take: pageSize,
    }),
    prisma.stack.count({ where })
  ]);

  return (
    <div className="space-y-6">
        <AdminPageHeader
            title="Stacks"
            action={{ label: "New Stack", href: "/admin/stacks/new" }}
        />

        <div className="w-full">
            <SearchInput placeholder="Search stacks..." />
        </div>

        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Slug</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Products</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {stacks.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="h-24 text-center">
                                {query ? "No stacks found matching your search." : "No stacks found."}
                            </TableCell>
                        </TableRow>
                    ) : (
                        stacks.map((stack) => (
                            <TableRow key={stack.id}>
                                <TableCell className="font-medium">
                                    {stack.name}
                                </TableCell>
                                <TableCell className="text-muted-foreground">{stack.slug}</TableCell>
                                <TableCell>
                                    <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10 dark:bg-blue-400/10 dark:text-blue-400 dark:ring-blue-400/30">
                                        {stack.type}
                                    </span>
                                </TableCell>
                                <TableCell>{stack._count.products}</TableCell>
                                <TableCell>
                                     {stack.isPublished ? (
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
                                    <StackActions stackId={stack.id} />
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
