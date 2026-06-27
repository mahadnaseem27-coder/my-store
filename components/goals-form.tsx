'use client'

import { useEffect, useState } from 'react'
import { Dumbbell, Save, TrendingDown } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { ProgressRing } from '@/components/progress-ring'
import { saveProfile, useAppState } from '@/lib/store'
import {
  ACTIVITY_LABELS,
  type ActivityLevel,
  calculateTargets,
  type Gender,
  type GoalType,
  type Profile,
} from '@/lib/types'

export function GoalsForm() {
  const { profile } = useAppState()

  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState<Gender>('male')
  const [activity, setActivity] = useState<ActivityLevel>('moderate')
  const [goal, setGoal] = useState<GoalType>('lose')

  // Hydrate fields from saved profile.
  useEffect(() => {
    if (profile) {
      setWeight(String(profile.weight))
      setHeight(String(profile.height))
      setAge(String(profile.age))
      setGender(profile.gender)
      setActivity(profile.activity)
      setGoal(profile.goal)
    }
  }, [profile])

  const draft: Profile | null =
    weight && height && age
      ? {
          weight: Number(weight),
          height: Number(height),
          age: Number(age),
          gender,
          activity,
          goal,
        }
      : null

  const preview = draft ? calculateTargets(draft) : null

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!draft) {
      toast.error('Weight, height aur age zaroori hain.')
      return
    }
    saveProfile(draft)
    toast.success('Goals save ho gaye! Target update ho gaya.')
  }

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold">Set Goals — Apne Targets</h1>
        <p className="text-sm text-muted-foreground">
          Apni details bharein, hum daily calorie target nikal lenge.
        </p>
      </div>

      {preview ? (
        <Card className="border-primary/20">
          <CardContent className="flex items-center gap-4 py-2">
            <ProgressRing
              value={preview.calories}
              max={preview.calories}
              size={96}
              strokeWidth={10}
              label="Daily Target"
              unit="kcal"
            />
            <div className="grid flex-1 grid-cols-3 gap-2 text-center">
              <Macro label="Protein" value={preview.protein} />
              <Macro label="Carbs" value={preview.carbs} />
              <Macro label="Fat" value={preview.fat} />
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Goal — Maqsad</CardTitle>
        </CardHeader>
        <CardContent>
          <ToggleGroup
            value={[goal]}
            onValueChange={(v) => {
              const next = v[0] as GoalType | undefined
              if (next) setGoal(next)
            }}
            variant="outline"
            className="grid w-full grid-cols-2"
          >
            <ToggleGroupItem value="lose" className="h-auto flex-col gap-1 py-3">
              <TrendingDown className="size-5" />
              <span className="font-semibold">Lose Weight</span>
              <span className="text-xs text-muted-foreground">Wazan kam</span>
            </ToggleGroupItem>
            <ToggleGroupItem value="gain" className="h-auto flex-col gap-1 py-3">
              <Dumbbell className="size-5" />
              <span className="font-semibold">Gain Muscle</span>
              <span className="text-xs text-muted-foreground">Muscle banayein</span>
            </ToggleGroupItem>
          </ToggleGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your Details — Aap ki Details</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel htmlFor="g-weight">Weight — Wazan (kg)</FieldLabel>
                <Input
                  id="g-weight"
                  type="number"
                  inputMode="decimal"
                  placeholder="70"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="g-height">Height — Qad (cm)</FieldLabel>
                <Input
                  id="g-height"
                  type="number"
                  inputMode="decimal"
                  placeholder="175"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="g-age">Age — Umar</FieldLabel>
                <Input
                  id="g-age"
                  type="number"
                  inputMode="numeric"
                  placeholder="25"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel>Gender — Jins</FieldLabel>
                <ToggleGroup
                  value={[gender]}
                  onValueChange={(v) => {
                    const next = v[0] as Gender | undefined
                    if (next) setGender(next)
                  }}
                  variant="outline"
                  className="grid w-full grid-cols-2"
                >
                  <ToggleGroupItem value="male">Male</ToggleGroupItem>
                  <ToggleGroupItem value="female">Female</ToggleGroupItem>
                </ToggleGroup>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="g-activity">Activity Level — Activity</FieldLabel>
              <Select
                value={activity}
                onValueChange={(v) => setActivity(v as ActivityLevel)}
              >
                <SelectTrigger id="g-activity" className="w-full">
                  <SelectValue placeholder="Choose activity level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {(
                      Object.keys(ACTIVITY_LABELS) as ActivityLevel[]
                    ).map((key) => (
                      <SelectItem key={key} value={key}>
                        {ACTIVITY_LABELS[key]}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <FieldDescription>
                Jitni zyada activity, utna zyada calorie target.
              </FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Button type="submit" size="lg" className="font-semibold">
        <Save data-icon="inline-start" />
        Save Goals — Mehfooz Karein
      </Button>
    </form>
  )
}

function Macro({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-secondary/50 p-2">
      <p className="text-base font-bold tabular-nums">{value}g</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}
