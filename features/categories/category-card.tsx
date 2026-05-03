"use client";

import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import type { Category } from "@/lib/api-types";

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <div className="flex items-center justify-between p-4 border-b border-hairline-soft bg-canvas last:border-0">
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className="font-medium text-sm truncate">{category.nome}</span>
        <span className="text-[10px] text-muted-foreground">
          Criada em {formatDate(category.createdAt)}
        </span>
      </div>
      <Badge
        variant={category.tipo === "receita" ? "success" : "secondary"}
        className="text-[10px] px-1.5 py-0"
      >
        {category.tipo}
      </Badge>
    </div>
  );
}
