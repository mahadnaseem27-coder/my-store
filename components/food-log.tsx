'use client'

import { Trash2, UtensilsCrossed } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { AddFoodDialog } from '@/components/add-food-dialog'
import {
  removeFood,
  useDayTotals,
  useHasHydrated,
  useTargets,
  useTodayFood,
} from '@/lib/store'

export function FoodLog() {
  const hydrated = useHasHydrated()
  const food = useTodayFood()
  const totals = useDayTotals()
  const targets = useTargets()

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold">Food Log — Khane ka Record</h1>
        <p className="text-sm text-muted-foreground tabular-nums">
          {"Today's Calories: "}
          {totals.calories} / {targets.calories} kcal
        </p>
      </div>

      <Card className="py-0">
        <CardContent className="grid grid-cols-3 gap-2 p-4 text-center">
          <Totals label="Protein" value={totals.protein} max={targets.protein} />
          <Totals label="Carbs" value={totals.carbs} max={targets.carbs} />
          <Totals label="Fat" value={totals.fat} max={targets.fat} />
        </CardContent>
      </Card>

      <AddFoodDialog />

      <Card>
        <CardHeader>
          <CardTitle>Today — Aaj ({food.length})</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {!hydrated ? (
            <div className="h-16 animate-pulse rounded-xl bg-secondary/50" />
          ) : food.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <UtensilsCrossed />
                </EmptyMedia>
                <EmptyTitle>Abhi tak kuch nahi</EmptyTitle>
                <EmptyDescription>
                  Upar &quot;Add Food&quot; se aaj ka khana add karein.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            food.map((f) => (
              <div
                key={f.id}
                className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium leading-tight">{f.name}</p>
                  <p className="text-xs text-muted-foreground">{f.quantity}</p>
                  <div className="mt-1 flex gap-3 text-xs text-muted-foreground tabular-nums">
                    <span>P {f.protein}g</span>
                    <span>C {f.carbs}g</span>
                    <span>F {f.fat}g</span>
                  </div>
                </div>
                <p className="shrink-0 font-bold text-primary tabular-nums">
                  {f.calories}
                  <span className="ml-0.5 text-xs font-normal text-muted-foreground">
                    kcal
                  </span>
                </p>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => removeFood(f.id)}
                  aria-label={`Remove ${f.name}`}
                >
                  <Trash2 />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function Totals({
  label,
  value,
  max,
}: {
  label: string
  value: number
  max: number
}) {
  return (
    <div className="rounded-lg bg-secondary/40 p-2">
      <p className="text-lg font-bold tabular-nums">{value}g</p>
      <p className="text-xs text-muted-foreground">
        {label} / {max}g
      </p>
    </div>
  )
}
