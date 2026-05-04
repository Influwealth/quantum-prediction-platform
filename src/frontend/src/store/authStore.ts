import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface AuthState {
  isAuthenticated: boolean;
  principal: string | null;
  displayName: string | null;
  login: (principal: string) => void;
  logout: () => void;
  setDisplayName: (name: string) => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    (set) => ({
      isAuthenticated: false,
      principal: null,
      displayName: null,

      login: (principal: string) =>
        set({ isAuthenticated: true, principal }, false, "auth/login"),

      logout: () =>
        set(
          { isAuthenticated: false, principal: null, displayName: null },
          false,
          "auth/logout",
        ),

      setDisplayName: (name: string) =>
        set({ displayName: name }, false, "auth/setDisplayName"),
    }),
    { name: "AuthStore" },
  ),
);
