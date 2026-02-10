"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Droplets, Menu, LogOut, User, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { toast } from "sonner";

const publicLinks = [
  { href: "/", label: "Home" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { data: session, status } = useSession();

  const isAuthenticated = status === "authenticated";
  const role = session?.user?.role;

  // Build nav links based on auth state
  const navLinks = [
    ...publicLinks,
    ...(isAuthenticated && role === "organization"
      ? [{ href: "/dashboard/org", label: "Find Donor" },
        {href: "/dashboard/org/profile", label: "Profile"}
      ]
      : []),
    ...(isAuthenticated && role === "donor"
      ? [{ href: "/search", label: "Find Donor" },
        { href: "/dashboard/donor", label: "Profile" }]
      : []),
  ];

  // Check if a link is active
  const isActive = (href: string) => {
    if (pathname === href) return true;
    // Only use startsWith for known parent routes with child pages
    const parentRoutes = ["/search"];
    if (parentRoutes.includes(href) && pathname.startsWith(href + "/")) {
      return true;
    }
    return false;
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <Droplets className="h-7 w-7 text-red-600" />
          <span className="text-xl font-bold">
            Red<span className="text-red-600">soil</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 md:flex">
          {
            navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "text-red-600 border-b-2 border-red-600 pb-1"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
        </nav>

        {/* Desktop right section */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                {session.user?.name}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground"
                aria-label="Notifications"
                onClick={() => toast.info("No Notifications Yet")}
              >
                <Bell className="h-5 w-5" />
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/auth/login">Sign in</Link>
              </Button>
              <Button
                asChild
                variant="default"
                className="bg-red-600 hover:bg-red-700"
              >
                <Link href="/auth/register">Register</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-70">
            <SheetTitle className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-red-600" />
              Redsoil
            </SheetTitle>
            <nav className="mt-6 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`text-sm font-medium transition-colors ${
                    isActive(link.href)
                      ? "text-red-600 font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              {isAuthenticated ? (
                <>
                  <div className="border-t pt-4 text-sm text-muted-foreground">
                    Signed in as {session.user?.name}
                  </div>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setOpen(false);
                      signOut({ callbackUrl: "/" });
                    }}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/auth/login" onClick={() => setOpen(false)}>
                      Sign in
                    </Link>
                  </Button>
                  <Button
                    asChild
                    className="w-full bg-red-600 hover:bg-red-700"
                  >
                    <Link href="/auth/register" onClick={() => setOpen(false)}>
                      Register
                    </Link>
                  </Button>
                </>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
