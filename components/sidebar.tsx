"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Dashboard" },
  { href: "/transacoes", label: "Transações" },
  { href: "/dividas", label: "Dívidas" },
  { href: "/categorias", label: "Categorias" },
  { href: "/metas", label: "Metas" },
  { href: "/contas", label: "Contas" },
];

interface SidebarProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Sidebar({ open, onOpenChange }: SidebarProps) {
  const pathname = usePathname();

  const navList = (
    <nav aria-label="Navegação principal" className="flex-1 px-4 space-y-2">
      {nav.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            onClick={() => onOpenChange?.(false)}
            className={cn(
              "block rounded-md px-3 py-2 text-[14px] font-medium transition-colors",
              isActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-on-dark-soft hover:bg-sidebar-accent hover:text-on-dark"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {open ? (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          aria-hidden="true"
          onClick={() => onOpenChange?.(false)}
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 border-r border-sidebar-border bg-sidebar flex flex-col transform transition-transform md:static md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="px-6 py-8 font-heading text-2xl text-sidebar-foreground tracking-tight">
          bfin
        </div>
        {navList}
      </aside>
    </>
  );
}
