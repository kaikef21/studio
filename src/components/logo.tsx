import { cn } from "@/lib/utils";
import { Package } from "lucide-react";
import React from "react";

export function AppLogo({ className }: { className?: string }) {
    return (
        <Package className={cn("text-primary", className)} />
    )
}
