import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_AUTH_URL,
  fetchOptions: { credentials: "include" },
});

export const { signIn, signUp, signOut, useSession } = authClient;

export type AppUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  phone?: string | null;
  role?: "admin" | "customer";
  isBlocked?: boolean;
};