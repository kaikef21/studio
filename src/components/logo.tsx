import { cn } from "@/lib/utils";
import { GanttChartSquare } from "lucide-react";
import React from "react";

export function AppLogo({ className }: { className?: string }) {
    return (
        <GanttChartSquare className={cn("text-primary-foreground", className)} />
    )
}
