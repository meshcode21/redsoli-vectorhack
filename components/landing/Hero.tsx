import Link from "next/link";
import { Droplets, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-red-50 via-white to-red-50 dark:from-red-950/20 dark:via-background dark:to-red-950/20">
      {/* Decorative background circles */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-80 w-80 rounded-full bg-red-200/30 blur-3xl dark:bg-red-900/20" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-red-200/30 blur-3xl dark:bg-red-900/20" />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 py-24 text-center md:py-32 lg:py-40">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-red-200 bg-white/80 px-4 py-1.5 text-sm font-medium text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-400">
          <Droplets className="h-4 w-4" />
          Blood Donation Platform — Pokhara, Nepal
        </div>

        {/* Headline */}
        <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
          Saving Lives in{" "}
          <span className="bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-transparent">
            Pokhara
          </span>
        </h1>

        {/* Sub-headline */}
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground md:text-xl">
          Connect hospitals with blood donors in real-time using geospatial
          search. Find the blood type you need within kilometers of your
          location — fast, reliable, and free.
        </p>

        {/* CTAs */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Button
            asChild
            size="lg"
            className="bg-red-600 text-lg hover:bg-red-700"
          >
            <Link href="/search">
              Find Blood
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="text-lg">
            <Link href="/dashboard/donor">Register as Donor</Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-8 border-t pt-10 md:gap-16">
          <div>
            <p className="text-3xl font-bold text-red-600">25+</p>
            <p className="mt-1 text-sm text-muted-foreground">Active Donors</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-red-600">3</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Partner Hospitals
            </p>
          </div>
          <div>
            <p className="text-3xl font-bold text-red-600">20km</p>
            <p className="mt-1 text-sm text-muted-foreground">Search Radius</p>
          </div>
        </div>
      </div>
    </section>
  );
}
