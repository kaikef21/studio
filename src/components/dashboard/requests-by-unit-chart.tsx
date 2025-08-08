
"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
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
  })).filter(u => u.total > 0); // Opcional: mostrar apenas unidades com solicitações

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
          margin={{ top: 0, right: 30, left: 10, bottom: 0 }}
        >
          <CartesianGrid horizontal={false} />
          <XAxis type="number" dataKey="total" hide />
          <YAxis
            dataKey="unit"
            type="category"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            className="text-xs"
            width={100} // Adjust width to prevent label cropping
            interval={0} // Ensure all labels are shown
          />
          <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
          <Bar dataKey="total" fill="var(--color-total)" radius={5} />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
