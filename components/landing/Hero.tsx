"use client";
import Link from "next/link";
import { Droplets, ArrowRight, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";

export default function Hero() {
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";

  return (
    <section className="relative overflow-hidden bg-linear-to-br from-red-50 via-white to-red-50">
      {/* Decorative background circles */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-80 w-80 rounded-full bg-red-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-red-200/30 blur-3xl" />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 py-24 text-center md:py-32 lg:py-40">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-red-200 bg-white/80 px-4 py-1.5 text-sm font-medium text-red-700">
          <Droplets className="h-4 w-4" />
          Emergency Donor Finder
        </div>

        {/* Headline */}
        <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
          Saving Lives in{" "}
          <span className="bg-linear-to-r from-red-600 to-red-500 bg-clip-text text-transparent">
            Nepal
          </span>
        </h1>

        {/* Sub-headline */}
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl">
          Connect with blood donors in real-time. Hospitals, clinics, and
          individuals can all request help using geospatial search. Find the
          blood type you need within kilometers of your location fast,
          reliable, and free.
        </p>

        {/* CTAs */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Button
            asChild
            size="lg"
            className="bg-red-600 text-lg hover:bg-red-700"
          >
            <Link
              href={
                session?.user?.role === "organization"
                  ? "dashboard/org"
                  : "/search"
              }
            >
              Find Donor
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="text-lg">
            {
              isAuthenticated ? (
                <Link
                  href={
                    session?.user?.role === "organization"
                      ? "dashboard/org/profile"
                      : "dashboard/donor/profile"
                  }
                  className="flex items-center">

                  <span className="flex items-center justify-center gap-2">
                    <span>View Profile</span>
                  </span>
                </Link>
              ) : (
                <Link
                  href="/auth/login"
                  className="flex items-center">

                  <span className="flex items-center justify-center gap-2">
                    <span>Login</span>
                    <LogIn className="h-5 w-5" />
                  </span>

                </Link>
              )
            }
            {/* <Link 
            href="/dashboard/donor" 
            className="flex items-center">
              {isAuthenticated ? (
                "View Profile"
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <span>Login</span>
                  <LogIn className="h-5 w-5" />
                </span>
              )}
            </Link> */}
          </Button>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-8 border-t pt-10 md:gap-16">
          <div>
            <p className="text-3xl font-bold text-red-600">2.4k+</p>
            <p className="mt-1 text-sm text-muted-foreground">Active Donors</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-red-600">150+</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Partner Hospitals
            </p>
          </div>
          <div>
            <p className="text-3xl font-bold text-red-600">50km</p>
            <p className="mt-1 text-sm text-muted-foreground">Search Radius</p>
          </div>
        </div>
      </div>
    </section>
  );
}
