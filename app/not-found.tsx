import Link from "next/link";
import { Droplets } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <Droplets className="h-16 w-16 text-red-600/50" />
      <div>
        <h1 className="text-4xl font-bold">404</h1>
        <p className="mt-2 text-lg text-muted-foreground">Page not found</p>
      </div>
      <Button asChild className="bg-red-600 hover:bg-red-700">
        <Link href="/">Go Home</Link>
      </Button>
    </div>
  );
}
