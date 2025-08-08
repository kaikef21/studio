
"use client"

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { ChangeRequest, Unit } from "@/lib/types";

interface RequestsByUnitChartProps {
  requests: ChangeRequest[];
  units: Unit[];
}

export function RequestsByUnitChart({ requests, units }: RequestsByUnitChartProps) {
  const unitCounts = units.map(unit => ({
    unit: unit.name,
    total: requests.filter(req => req.unit === unit.name).length
  }));

  return (
    <div className="h-[300px] w-full">
      <ChartContainer
        config={{
          total: {
            label: "Solicitações",
            color: "hsl(var(--chart-1))",
          },
        }}
        className="w-full h-full"
      >
        <BarChart
          accessibilityLayer
          data={unitCounts}
          layout="vertical"
          margin={{ top: 0, right: 20, left: 10, bottom: 0 }}
        >
          <CartesianGrid horizontal={false} />
          <XAxis type="number" dataKey="total" hide />
          <XAxis
            type="category"
            dataKey="unit"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            tickFormatter={(value) => value}
            className="text-xs"
          />
          <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
          <Bar dataKey="total" fill="var(--color-total)" radius={5} layout="vertical">
             {/* This would be for individual labels on bars if needed */}
          </Bar>
        </BarChart>
      </ChartContainer>
    </div>
  );
}
