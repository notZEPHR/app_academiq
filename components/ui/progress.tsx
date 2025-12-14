"use client"

import * as React from "react"
import * as ProgressPrimitive from "@radix-ui/react-progress"

import {cn} from "@/lib/utils"

function Progress({
                      className,
                      value,
                      color,
                      ...props
                  }: React.ComponentProps<typeof ProgressPrimitive.Root>) {
    // Avoid dynamic Tailwind classes like `bg-${color}` which can be purged.
    // Map known color tokens to explicit, safelisted class names.
    const bgClass =
        color === "red-500"
            ? "bg-red-500"
            : color === "yellow-500"
                ? "bg-yellow-500"
                : color === "emerald-500"
                    ? "bg-emerald-500"
                    : typeof color === "string" && color.length
                        ? `bg-${color}` // fallback (may be purged if dynamic)
                        : "bg-primary";
    return (
        <ProgressPrimitive.Root
            data-slot="progress"
            className={cn(
                "bg-primary/20 relative h-2 w-full overflow-hidden rounded-full",
                className
            )}
            {...props}
        >
            <ProgressPrimitive.Indicator
                data-slot="progress-indicator"
                className={cn("h-full w-full flex-1 transition-all", bgClass)}
                style={{transform: `translateX(-${100 - (value || 0)}%)`}}
            />
        </ProgressPrimitive.Root>
    )
}

export {Progress}
