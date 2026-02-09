/**
 * components/providers/SessionProvider.tsx
 * Wraps the app in NextAuth SessionProvider for client-side session access.
 */

"use client";

import { SessionProvider as NextAuthSessionProvider } from "next-auth/react";

export default function SessionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <NextAuthSessionProvider>{children}</NextAuthSessionProvider>;
}
