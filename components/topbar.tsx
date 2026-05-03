import { AccountSwitcher } from "./account-switcher";

export function Topbar() {
  return (
    <header className="flex h-14 items-center justify-between gap-2 border-b border-border bg-background pl-16 pr-4 sm:px-6">
      <div className="font-medium text-sm text-muted-foreground" />
      <div className="flex items-center gap-3 sm:gap-4">
        <AccountSwitcher />
        <a
          href="/auth/logout"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          Sair
        </a>
      </div>
    </header>
  );
}
