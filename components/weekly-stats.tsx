'use client'

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  XAxis,
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { useHasHydrated, useTargets, useWeeklyCalories } from '@/lib/store'

const chartConfig = {
  calories: {
    label: 'Calories',
    color: 'var(--chart-1)',
  },
} satisfies ChartConfig

export function WeeklyStats() {
  const hydrated = useHasHydrated()
  const data = useWeeklyCalories()
  const targets = useTargets()

  const logged = data.filter((d) => d.calories > 0)
  const avg =
    logged.length > 0
      ? Math.round(logged.reduce((s, d) => s + d.calories, 0) / logged.length)
      : 0
  const onTarget = data.filter(
    (d) => d.calories > 0 && d.calories <= targets.calories,
  ).length

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold">Weekly Stats — Haftawar Report</h1>
        <p className="text-sm text-muted-foreground">
          Pichle 7 din: calorie intake vs target.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Avg / din" value={`${avg}`} unit="kcal" />
        <StatCard label="Target" value={`${targets.calories}`} unit="kcal" />
        <StatCard label="On Target" value={`${onTarget}`} unit="days" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Last 7 Days — Calories</CardTitle>
          <CardDescription>
            Green bar target ke andar, red bar target se zyada. Dashed line =
            target ({targets.calories} kcal).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!hydrated ? (
            <div className="h-[220px] animate-pulse rounded-xl bg-secondary/50" />
          ) : (
            <ChartContainer config={chartConfig} className="h-[220px] w-full">
              <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent />}
                />
                <ReferenceLine
                  y={targets.calories}
                  stroke="var(--muted-foreground)"
                  strokeDasharray="4 4"
                />
                <Bar dataKey="calories" radius={[6, 6, 0, 0]}>
                  {data.map((entry) => (
                    <Cell
                      key={entry.date}
                      fill={
                        entry.calories > targets.calories
                          ? 'var(--destructive)'
                          : 'var(--chart-1)'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({
  label,
  value,
  unit,
}: {
  label: string
  value: string
  unit: string
}) {
  return (
    <Card className="py-0">
      <CardContent className="p-3 text-center">
        <p className="text-xl font-bold tabular-nums">{value}</p>
        <p className="text-xs text-muted-foreground">
          {label} ({unit})
        </p>
      </CardContent>
    </Card>
  )
}
