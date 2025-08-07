
"use client"

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { ChangeRequest } from "@/lib/types";
import { format, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface RequestsOverTimeChartProps {
  requests: ChangeRequest[];
}

function getDateFromRequest(submittedDate: ChangeRequest['submittedDate']): Date {
    if (!submittedDate) return new Date();
    if (typeof submittedDate === 'string') {
        const d = new Date(submittedDate);
        if (!isNaN(d.getTime())) {
            return d;
        }
    }
    // Handle Firestore Timestamp
    if (submittedDate && 'toDate' in submittedDate && typeof submittedDate.toDate === 'function') {
        return submittedDate.toDate();
    }
    return new Date();
}

export function RequestsOverTimeChart({ requests }: RequestsOverTimeChartProps) {
  const chartData = Array.from({ length: 6 }).map((_, i) => {
    const month = subMonths(new Date(), 5 - i);
    return {
      month: format(month, 'MMM/yy', { locale: ptBR }),
      total: 0
    };
  });

  requests.forEach(request => {
    const requestDate = getDateFromRequest(request.submittedDate);
    if (isNaN(requestDate.getTime())) return;
    const requestMonthStr = format(requestDate, 'MMM/yy', { locale: ptBR });
    const monthData = chartData.find(d => d.month === requestMonthStr);
    if (monthData) {
      monthData.total += 1;
    }
  });

  return (
    <div className="h-[250px] w-full">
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
          data={chartData}
          margin={{ top: 20, right: 20, left: -10, bottom: 0 }}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="month"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            tickFormatter={(value) => value.charAt(0).toUpperCase() + value.slice(1)}
          />
          <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
          <Bar dataKey="total" fill="var(--color-total)" radius={8} />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
