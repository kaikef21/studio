
"use client"

import { Pie, PieChart, Cell } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart"
import type { ChangeRequest } from "@/lib/types";

interface RequestsByStatusChartProps {
  requests: ChangeRequest[];
}

const COLORS = {
  'Aprovado': 'hsl(var(--chart-2))', // green
  'Em andamento': 'hsl(var(--chart-1))', // blue
  'Rejeitado': 'hsl(var(--chart-5))', // red
};

const statusTranslation: Record<keyof typeof COLORS, string> = {
  'Aprovado': 'Aprovado',
  'Em andamento': 'Em andamento',
  'Rejeitado': 'Rejeitado',
}

export function RequestsByStatusChart({ requests }: RequestsByStatusChartProps) {
  const statusCounts = requests.reduce((acc, req) => {
    if (!req.status.startsWith('Aguardando Revisão')) {
      acc[req.status] = (acc[req.status] || 0) + 1;
    }
    return acc;
  }, {} as Record<ChangeRequest['status'], number>);

  const chartData = Object.entries(statusCounts).map(([name, value]) => ({
    name: statusTranslation[name as keyof typeof statusTranslation] || name,
    value,
    fill: COLORS[name as keyof typeof COLORS],
  }));

  const chartConfig = chartData.reduce((acc, item) => {
    acc[item.name] = { label: item.name, color: item.fill };
    return acc;
  }, {} as any);

  return (
    <div className="h-full w-full flex items-center justify-center">
      <ChartContainer
        config={chartConfig}
        className="mx-auto aspect-square w-full max-w-[300px]"
      >
        <PieChart>
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel />}
          />
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius={60}
            strokeWidth={5}
          >
             {chartData.map((entry) => (
              <Cell key={`cell-${entry.name}`} fill={entry.fill} />
            ))}
          </Pie>
           <ChartLegend
            content={<ChartLegendContent nameKey="name" />}
            className="-translate-y-[15px] flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
          />
        </PieChart>
      </ChartContainer>
    </div>
  );
}
