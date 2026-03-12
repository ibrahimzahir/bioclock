import { getTools } from "@/actions/tools";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Plus, Globe, FileText } from "lucide-react";
import { ToolActions } from "./tool-actions";

export default async function ToolsPage() {
  const tools = await getTools();

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
      <AdminPageHeader
        title="Popular Tools"
        description="Manage developer tools, libraries, and packages"
        actions={
          <Button asChild>
            <Link href="/admin/tools/new">
              <Plus className="mr-2 h-4 w-4" />
              Add Tool
            </Link>
          </Button>
        }
      />

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Tags</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Links</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tools.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No tools found. Add your first tool to get started.
                </TableCell>
              </TableRow>
            ) : (
              tools.map((tool) => (
                <TableRow key={tool.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {tool.image && (
                        <img
                          src={tool.image}
                          alt={tool.name}
                          className="w-8 h-8 rounded object-cover"
                        />
                      )}
                      <div>
                        <div className="font-medium">{tool.name}</div>
                        <div className="text-xs text-muted-foreground">/{tool.slug}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{tool.category.name}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {tool.tags.slice(0, 3).map((t) => (
                        <Badge key={t.tag.id} variant="secondary" className="text-xs">
                          {t.tag.name}
                        </Badge>
                      ))}
                      {tool.tags.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{tool.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={tool.isPublished ? "default" : "secondary"}>
                      {tool.isPublished ? "Published" : "Draft"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center gap-2">
                      {tool.websiteUrl && (
                        <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer">
                          <Globe className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                        </a>
                      )}
                      {tool.docsUrl && (
                        <a href={tool.docsUrl} target="_blank" rel="noopener noreferrer">
                          <FileText className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                        </a>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <ToolActions toolId={tool.id} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
