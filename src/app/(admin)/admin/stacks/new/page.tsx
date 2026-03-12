import { createStack } from "@/actions/stacks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { prisma } from "@/lib/prisma";
import { StackForm } from "./stack-form";

export const dynamic = 'force-dynamic';

export default async function NewStackPage() {
  const products = await prisma.product.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, image: true }
  });

  return (
    <div className="space-y-6">
       <StackForm products={products} />
    </div>
  );
}
