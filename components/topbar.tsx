import { AccountSwitcher } from "./account-switcher";

export function Topbar() {
  return (
    <header className="flex h-14 items-center justify-between gap-2 border-b pl-16 pr-4 sm:px-6 bg-white dark:bg-black">
      <div className="font-medium text-sm text-zinc-600 dark:text-zinc-400" />
      <div className="flex items-center gap-3 sm:gap-4">
        <AccountSwitcher />
        <a
          href="/auth/logout"
          className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          Sair
        </a>
      </div>
    </header>
  );
}
