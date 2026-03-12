import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from 'next/link';
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductActions } from "./product-actions";
import { SearchInput } from "@/components/search-input";
import { PaginationWithLinks } from "@/components/pagination-with-links";
import { AdminPageHeader } from "@/components/admin-page-header";

interface ProductsPageProps {
  searchParams: Promise<{
    query?: string;
    page?: string;
  }>;
}

export default async function ProductsPage(props: ProductsPageProps) {
  const searchParams = await props.searchParams;
  const query = searchParams.query || "";
  const currentPage = Number(searchParams.page) || 1;
  const pageSize = 10;
  const skip = (currentPage - 1) * pageSize;

  const where = query ? {
    OR: [
        { name: { contains: query, mode: 'insensitive' as const } },
        { description: { contains: query, mode: 'insensitive' as const } },
        { category: { contains: query, mode: 'insensitive' as const } }
    ]
  } : {};

  const [products, totalCount] = await Promise.all([
    prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
    }),
    prisma.product.count({ where })
  ]);

  return (
    <div className="space-y-6">
        <AdminPageHeader
            title="Products"
            action={{ label: "New Product", href: "/admin/products/new" }}
        />
        
        <div className="w-full">
            <SearchInput placeholder="Search products..." />
        </div>

        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[100px]">Image</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {products.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={5} className="h-24 text-center">
                                {query ? "No products found matching your search." : "No products found."}
                            </TableCell>
                        </TableRow>
                    ) : (
                        products.map((product) => (
                            <TableRow key={product.id}>
                                <TableCell>
                                    <div className="aspect-square h-12 w-12 overflow-hidden rounded-md bg-muted">
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={product.image || "/placeholder.png"}
                                            alt={product.name}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                </TableCell>
                                <TableCell className="font-medium">
                                    <div className="flex flex-col">
                                        <span>{product.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell>{product.category || "—"}</TableCell>
                                <TableCell>
                                    {product.price ? `${Number(product.price).toFixed(2)} ${product.currency}` : "—"}
                                </TableCell>
                                <TableCell className="text-right">
                                    <ProductActions productId={product.id} />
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
