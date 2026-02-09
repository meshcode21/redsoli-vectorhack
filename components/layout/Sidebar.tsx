"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MapPin,
  Search,
  Bell,
  Settings,
  Droplets,
  User,
  LayoutDashboard,
} from "lucide-react";
import { cn } from "@/lib/utils";

const sidebarLinks = [
  { href: "/dashboard/org", label: "Dashboard", icon: LayoutDashboard },
  {
    href: "/dashboard/org",
    label: "Search Donors",
    icon: Search,
    hash: "#search",
  },
  { href: "/dashboard/donor", label: "Donor Profile", icon: User },
  { href: "#", label: "Alerts (Soon)", icon: Bell },
  { href: "#", label: "Settings (Soon)", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 flex-col border-r bg-sidebar">
      {/* Sidebar header */}
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <Droplets className="h-6 w-6 text-red-600" />
        <span className="text-lg font-bold">
          Red<span className="text-red-600">soil</span>
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {sidebarLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.label}
              href={link.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t px-6 py-4">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-red-600" />
          <span className="text-xs text-muted-foreground">Pokhara, Nepal</span>
        </div>
      </div>
    </aside>
  );
}
