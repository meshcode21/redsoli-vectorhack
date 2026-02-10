"use client";
import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import GuestSearch from "@/components/landing/GuestSearch";
import { Droplets, Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";

export default function HomePage() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center flex-col">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* <Navbar /> */}
      <main className="flex-1">
        <Hero />
        <Features />
        {/* <GuestSearch /> */}
      </main>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 text-center">
          <div className="flex items-center gap-2">
            <Droplets className="h-5 w-5 text-red-600" />
            <span className="font-bold">
              Red<span className="text-red-600">soil</span>
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            Blood Donation Platform — Pokhara, Nepal
          </p>
          <p className="text-xs text-muted-foreground/60">
            &copy; {new Date().getFullYear()} Redsoil. Saving lives through
            technology.
          </p>
        </div>
      </footer>
    </div>
  );
}
