import { MapPin, Phone, Bell } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: MapPin,
    title: "Live Location Tracking",
    description:
      "Find nearby blood donors using real-time geospatial search powered by MongoDB. Search within 1–20 km of your hospital or location.",
    badge: null,
  },
  {
    icon: Phone,
    title: "Direct Contact",
    description:
      "Connect instantly with available donors through the platform. View their blood type, availability, and contact information at a glance.",
    badge: "Coming Soon",
  },
  {
    icon: Bell,
    title: "Emergency Alerts",
    description:
      "Send email notifications to nearby donors in emergencies. Donors receive alerts with blood type needed and urgency level.",
    badge: "Email • SMS Soon",
  },
];

export default function Features() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20">
      {/* Section heading */}
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          How It Works
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          A simple, powerful platform connecting those who need blood with those
          who can give it.
        </p>
      </div>

      {/* Feature cards */}
      <div className="grid gap-6 md:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Card
              key={feature.title}
              className="relative border-0 bg-gradient-to-b from-muted/50 to-muted/20 transition-shadow hover:shadow-lg"
            >
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
                  <Icon className="h-6 w-6 text-red-600" />
                </div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  {feature.badge && (
                    <Badge variant="secondary" className="text-xs">
                      {feature.badge}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
