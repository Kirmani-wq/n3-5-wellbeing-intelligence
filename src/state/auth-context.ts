import { createContext, type Context } from "react";
import type { User } from "@supabase/supabase-js";

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isEmailUser: boolean;
  signOut: () => Promise<void>;
}

const hotAuthContext = import.meta.hot?.data?.["authContext"] as
  | Context<AuthContextValue | null>
  | undefined;

export const AuthContext: Context<AuthContextValue | null> =
  hotAuthContext ?? createContext<AuthContextValue | null>(null);

if (import.meta.hot) {
  import.meta.hot.dispose((data) => {
    data["authContext"] = AuthContext;
  });
}