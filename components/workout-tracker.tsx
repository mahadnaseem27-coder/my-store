'use client'

import { useMemo, useState } from 'react'
import { Dumbbell, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import {
  addWorkout,
  removeWorkout,
  todayKey,
  useAppState,
  useHasHydrated,
} from '@/lib/store'

export function WorkoutTracker() {
  const hydrated = useHasHydrated()
  const { workouts } = useAppState()

  const today = todayKey()
  const todays = useMemo(
    () => workouts.filter((w) => w.date === today),
    [workouts, today],
  )

  const totalVolume = todays.reduce(
    (sum, w) => sum + w.sets * w.reps * w.weight,
    0,
  )

  const [name, setName] = useState('')
  const [sets, setSets] = useState('')
  const [reps, setReps] = useState('')
  const [weight, setWeight] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !sets || !reps) {
      toast.error('Exercise name, sets aur reps zaroori hain.')
      return
    }
    addWorkout({
      name: name.trim(),
      sets: Number(sets),
      reps: Number(reps),
      weight: Number(weight) || 0,
    })
    toast.success(`${name.trim()} log ho gaya.`)
    setName('')
    setSets('')
    setReps('')
    setWeight('')
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold">Workout Tracker — Exercise Log</h1>
        <p className="text-sm text-muted-foreground tabular-nums">
          Aaj: {todays.length} exercises &middot; Volume {totalVolume} kg
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Exercise — Exercise Shamil Karein</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="w-name">
                  Exercise Name — Exercise ka naam
                </FieldLabel>
                <Input
                  id="w-name"
                  placeholder="e.g. Bench Press"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </Field>
              <div className="grid grid-cols-3 gap-3">
                <Field>
                  <FieldLabel htmlFor="w-sets">Sets</FieldLabel>
                  <Input
                    id="w-sets"
                    type="number"
                    inputMode="numeric"
                    placeholder="3"
                    value={sets}
                    onChange={(e) => setSets(e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="w-reps">Reps</FieldLabel>
                  <Input
                    id="w-reps"
                    type="number"
                    inputMode="numeric"
                    placeholder="10"
                    value={reps}
                    onChange={(e) => setReps(e.target.value)}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="w-weight">Weight (kg)</FieldLabel>
                  <Input
                    id="w-weight"
                    type="number"
                    inputMode="decimal"
                    placeholder="40"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  />
                </Field>
              </div>
              <Button type="submit" size="lg" className="font-semibold">
                <Plus data-icon="inline-start" />
                Log Exercise
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Today — Aaj ({todays.length})</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {!hydrated ? (
            <div className="h-16 animate-pulse rounded-xl bg-secondary/50" />
          ) : todays.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Dumbbell />
                </EmptyMedia>
                <EmptyTitle>Aaj koi workout nahi</EmptyTitle>
                <EmptyDescription>
                  Upar form se apni pehli exercise log karein.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            todays.map((w) => (
              <div
                key={w.id}
                className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-3"
              >
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Dumbbell className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium leading-tight">{w.name}</p>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    {w.sets} sets &times; {w.reps} reps
                    {w.weight > 0 ? ` @ ${w.weight} kg` : ''}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => removeWorkout(w.id)}
                  aria-label={`Remove ${w.name}`}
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
