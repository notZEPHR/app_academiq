"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

interface SidebarBrandingProps {
  schoolName?: string;
  className?: string;
}

export function SidebarBranding({
  schoolName = "Greenwood International School",
  className,
}: SidebarBrandingProps) {
  const [mounted, setMounted] = React.useState(false);

  // Ensure we only read theme on the client to avoid hydration issues
  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Until mounted, don't render the logo at all to avoid mismatch
  if (!mounted) {
    return null;
  }

  return (
    <Link
      href="/"
      className={cn(
        "flex items-start gap-3 px-2 py-3 rounded-lg transition-colors hover:bg-sidebar-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring group",
        className
      )}
    >
      <div className="shrink-0 mt-0.5">
            <Image
              src="/logo-light.svg"
              alt={`${schoolName} logo`}
              width={32}
              height={32}
              priority
              className="h-8 w-8 dark:hidden"
            />
            <Image
              src="/logo-dark.svg"
              alt={`${schoolName} logo`}
              width={32}
              height={32}
              priority
              className="hidden h-8 w-8 dark:block"
            />
      </div>
      <div className="flex flex-col gap-0.5 min-w-0 flex-1">
        <span className="font-semibold text-base leading-tight text-sidebar-foreground truncate">
          Academiq
        </span>
        <span
          className={cn(
            "text-xs leading-tight truncate transition-colors",
            "text-sidebar-foreground/70 dark:text-sidebar-foreground/85"
          )}
        >
          {schoolName}
        </span>
      </div>
    </Link>
  );
}
