
"use client"

import { Pie, PieChart, Cell, Tooltip } from "recharts"
import { ChartContainer, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart"
import type { ChangeRequest } from "@/lib/types";

interface RequestsByStatusChartProps {
  requests: ChangeRequest[];
}

const COLORS = {
  'Aprovado': 'hsl(var(--chart-2))', // green
  'Em Aprovação': 'hsl(var(--chart-1))', // blue
  'Rejeitado': 'hsl(var(--chart-5))', // red
  'Aguardando Revisão Inicial': 'hsl(var(--chart-3))', // yellow
};

const statusTranslation = {
  'Aprovado': 'Aprovado',
  'Em Aprovação': 'Em Aprovação',
  'Rejeitado': 'Rejeitado',
  'Aguardando Revisão Inicial': 'Revisão Pendente',
}

export function RequestsByStatusChart({ requests }: RequestsByStatusChartProps) {
  const statusCounts = requests.reduce((acc, req) => {
    acc[req.status] = (acc[req.status] || 0) + 1;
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
    <div className="h-[300px] w-full flex items-center justify-center">
      <ChartContainer
        config={chartConfig}
        className="mx-auto aspect-square w-full max-w-[300px]"
      >
        <PieChart>
          <Tooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel nameKey="name" />}
          />
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius={60}
            strokeWidth={5}
            labelLine={false}
            label={({
              cx,
              cy,
              midAngle,
              innerRadius,
              outerRadius,
              value,
              index,
            }) => {
              const RADIAN = Math.PI / 180
              const radius = 12 + innerRadius + (outerRadius - innerRadius)
              const x = cx + radius * Math.cos(-midAngle * RADIAN)
              const y = cy + radius * Math.sin(-midAngle * RADIAN)

              return (
                <text
                  x={x}
                  y={y}
                  className="fill-muted-foreground text-xs"
                  textAnchor={x > cx ? "start" : "end"}
                  dominantBaseline="central"
                >
                  {chartData[index].name} ({value})
                </text>
              )
            }}
          >
             {chartData.map((entry) => (
              <Cell key={`cell-${entry.name}`} fill={entry.fill} />
            ))}
          </Pie>
           <ChartLegend
            content={<ChartLegendContent nameKey="name" />}
            className="-translate-y-[10px] flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
          />
        </PieChart>
      </ChartContainer>
    </div>
  );
}
