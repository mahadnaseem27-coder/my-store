'use client'

import Link from 'next/link'
import { Flame, Settings, TrendingDown, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ProgressRing } from '@/components/progress-ring'
import { AddFoodDialog } from '@/components/add-food-dialog'
import {
  useAppState,
  useDayTotals,
  useHasHydrated,
  useTargets,
} from '@/lib/store'

export function Dashboard() {
  const hydrated = useHasHydrated()
  const { profile } = useAppState()
  const targets = useTargets()
  const totals = useDayTotals()

  const remaining = Math.max(targets.calories - totals.calories, 0)
  const over = totals.calories > targets.calories
  const goalLabel = profile?.goal === 'gain' ? 'Gain Muscle' : 'Lose Weight'

  if (!hydrated) {
    return <div className="h-64 animate-pulse rounded-2xl bg-card" />
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Daily target banner */}
      <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-card to-card py-0">
        <CardContent className="flex items-center justify-between gap-4 p-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Daily Target — Aaj ka hadaf
            </p>
            <p className="mt-1 text-3xl font-bold tabular-nums">
              {targets.calories}
              <span className="ml-1 text-base font-medium text-muted-foreground">
                kcal
              </span>
            </p>
            <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
              {profile?.goal === 'gain' ? (
                <TrendingUp className="size-3.5" />
              ) : (
                <TrendingDown className="size-3.5" />
              )}
              {goalLabel}
            </div>
          </div>
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Flame className="size-7" />
          </div>
        </CardContent>
      </Card>

      {!profile ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center gap-3 py-6 text-center">
            <p className="text-sm text-muted-foreground text-balance">
              Apne goals set karein taake daily calorie target auto-calculate ho.
            </p>
            <Button render={<Link href="/goals" />} variant="secondary">
              <Settings data-icon="inline-start" />
              Set Goals
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {/* Main calorie ring */}
      <Card>
        <CardContent className="flex flex-col items-center gap-4 pt-2">
          <ProgressRing
            value={totals.calories}
            max={targets.calories}
            size={180}
            strokeWidth={14}
            label="Calories Eaten — Khaya"
            unit="kcal"
            sublabel={`Target: ${targets.calories} kcal`}
          />
          <div className="grid w-full grid-cols-2 gap-3">
            <Stat
              label="Eaten — Khaya"
              value={`${totals.calories}`}
              unit="kcal"
            />
            <Stat
              label={over ? 'Over — Zyada' : 'Remaining — Baqi'}
              value={`${over ? totals.calories - targets.calories : remaining}`}
              unit="kcal"
              highlight={over ? 'over' : 'ok'}
            />
          </div>
        </CardContent>
      </Card>

      {/* Macro rings */}
      <div className="grid grid-cols-3 gap-3">
        <MacroCard
          label="Protein"
          value={totals.protein}
          max={targets.protein}
          colorVar="var(--chart-1)"
        />
        <MacroCard
          label="Carbs"
          value={totals.carbs}
          max={targets.carbs}
          colorVar="var(--chart-2)"
        />
        <MacroCard
          label="Fat"
          value={totals.fat}
          max={targets.fat}
          colorVar="var(--chart-3)"
        />
      </div>

      <AddFoodDialog />
    </div>
  )
}

function Stat({
  label,
  value,
  unit,
  highlight,
}: {
  label: string
  value: string
  unit: string
  highlight?: 'over' | 'ok'
}) {
  return (
    <div className="rounded-xl bg-secondary/50 p-3 text-center">
      <p
        className={
          highlight === 'over'
            ? 'text-2xl font-bold tabular-nums text-destructive'
            : 'text-2xl font-bold tabular-nums'
        }
      >
        {value}
      </p>
      <p className="text-xs text-muted-foreground">
        {label} ({unit})
      </p>
    </div>
  )
}

function MacroCard({
  label,
  value,
  max,
  colorVar,
}: {
  label: string
  value: number
  max: number
  colorVar: string
}) {
  return (
    <Card className="py-0">
      <CardContent className="flex justify-center p-3">
        <ProgressRing
          value={value}
          max={max}
          size={92}
          strokeWidth={9}
          label={label}
          unit="g"
          sublabel={`/ ${max}g`}
          colorVar={colorVar}
        />
      </CardContent>
    </Card>
  )
}
