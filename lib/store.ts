import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AccountState {
  activeAccountId: string | null;
  setActiveAccountId: (id: string | null) => void;
}

export const useAccountStore = create<AccountState>()(
  persist(
    (set) => ({
      activeAccountId: null,
      setActiveAccountId: (id) => set({ activeAccountId: id }),
    }),
    {
      name: "bfin-active-account",
      storage: createJSONStorage(() => ({
        getItem: (name) => {
          const match = document.cookie.match(
            new RegExp("(?:^|; )" + name.replace(/([$?*|{}\[\]\\/\\+^])/g, "\\$1") + "=([^;]*)")
          );
          return match ? decodeURIComponent(match[1]) : null;
        },
        setItem: (name, value) => {
          document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; SameSite=Lax`;
        },
        removeItem: (name) => {
          document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
        },
      })),
    }
  )
);
