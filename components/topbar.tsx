import { AccountSwitcher } from "./account-switcher";

export function Topbar() {
  return (
    <header className="flex h-16 items-center justify-between gap-2 border-b border-border bg-canvas px-4 sm:px-6">
      <div className="font-heading text-xl md:hidden tracking-tight">bfin</div>
      <div className="hidden md:block font-medium text-sm text-muted" />
      <div className="flex items-center gap-4">
        <AccountSwitcher />
        <a
          href="/auth/logout"
          className="text-sm text-muted hover:text-ink transition-colors"
        >
          Sair
        </a>
      </div>
    </header>
  );
}
