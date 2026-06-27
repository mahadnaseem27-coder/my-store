'use client'

import { useState } from 'react'
import { Plus, Sparkles, Loader2, Check, Pencil } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { addFood } from '@/lib/store'

interface ScannedItem {
  name: string
  quantity: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export function AddFoodDialog({
  trigger,
}: {
  trigger?: React.ReactElement
}) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          trigger ?? (
            <Button size="lg" className="w-full font-semibold">
              <Plus data-icon="inline-start" />
              Add Food — Khana Add Karein
            </Button>
          )
        }
      />
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Food — Khana Shamil Karein</DialogTitle>
          <DialogDescription>
            Khud likhein ya AI se calories estimate karwayein.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="ai" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="ai">
              <Sparkles data-icon="inline-start" />
              AI Scanner
            </TabsTrigger>
            <TabsTrigger value="manual">
              <Pencil data-icon="inline-start" />
              Manual
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ai">
            <AIScanner onDone={() => setOpen(false)} />
          </TabsContent>
          <TabsContent value="manual">
            <ManualEntry onDone={() => setOpen(false)} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

function ManualEntry({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !calories) {
      toast.error('Food name aur calories zaroori hain.')
      return
    }
    addFood({
      name: name.trim(),
      quantity: quantity.trim() || '1 serving',
      calories: Number(calories),
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
    })
    toast.success(`${name.trim()} add ho gaya.`)
    onDone()
  }

  return (
    <form onSubmit={handleSubmit} className="pt-4">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="m-name">Food Name — Khane ka naam</FieldLabel>
          <Input
            id="m-name"
            placeholder="e.g. Chicken Biryani"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="m-qty">Quantity — Maqdar</FieldLabel>
          <Input
            id="m-qty"
            placeholder="e.g. 1 plate"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor="m-cal">Calories (kcal)</FieldLabel>
            <Input
              id="m-cal"
              type="number"
              inputMode="numeric"
              placeholder="0"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="m-pro">Protein (g)</FieldLabel>
            <Input
              id="m-pro"
              type="number"
              inputMode="numeric"
              placeholder="0"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="m-carb">Carbs (g)</FieldLabel>
            <Input
              id="m-carb"
              type="number"
              inputMode="numeric"
              placeholder="0"
              value={carbs}
              onChange={(e) => setCarbs(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="m-fat">Fat (g)</FieldLabel>
            <Input
              id="m-fat"
              type="number"
              inputMode="numeric"
              placeholder="0"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
            />
          </Field>
        </div>
        <Button type="submit" size="lg" className="font-semibold">
          <Plus data-icon="inline-start" />
          Add to Log
        </Button>
      </FieldGroup>
    </form>
  )
}

function AIScanner({ onDone }: { onDone: () => void }) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [items, setItems] = useState<ScannedItem[] | null>(null)

  async function handleScan() {
    if (!text.trim()) {
      toast.error('Pehle khana likhein.')
      return
    }
    setLoading(true)
    setItems(null)
    try {
      const res = await fetch('/api/scan-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Scan failed')
      if (!data.items?.length) {
        toast.error('Koi food item nahi mila. Dobara likhein.')
        return
      }
      setItems(data.items)
    } catch (err) {
      console.log('[v0] scan error', err)
      toast.error('AI scan fail ho gaya. Dobara try karein.')
    } finally {
      setLoading(false)
    }
  }

  function saveAll() {
    if (!items) return
    for (const it of items) {
      addFood({
        name: it.name,
        quantity: it.quantity,
        calories: it.calories,
        protein: it.protein,
        carbs: it.carbs,
        fat: it.fat,
      })
    }
    const total = items.reduce((s, i) => s + i.calories, 0)
    toast.success(`${items.length} items add hue — ${total} kcal.`)
    onDone()
  }

  return (
    <div className="flex flex-col gap-4 pt-4">
      <Field>
        <FieldLabel htmlFor="ai-text">
          Kya khaya? — Apne alfaaz mein likhein
        </FieldLabel>
        <Textarea
          id="ai-text"
          rows={3}
          placeholder='e.g. "2 roti, chicken salan, 1 boiled egg"'
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </Field>

      <Button onClick={handleScan} disabled={loading} size="lg" className="font-semibold">
        {loading ? (
          <Loader2 data-icon="inline-start" className="animate-spin" />
        ) : (
          <Sparkles data-icon="inline-start" />
        )}
        {loading ? 'Calculating…' : 'AI se Estimate Karein'}
      </Button>

      {items ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            {items.map((it, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-border bg-secondary/40 p-3"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-medium leading-tight">{it.name}</p>
                  <p className="shrink-0 font-bold text-primary tabular-nums">
                    {it.calories} kcal
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">{it.quantity}</p>
                <div className="mt-1.5 flex gap-3 text-xs text-muted-foreground tabular-nums">
                  <span>P {it.protein}g</span>
                  <span>C {it.carbs}g</span>
                  <span>F {it.fat}g</span>
                </div>
              </div>
            ))}
          </div>
          <Button onClick={saveAll} size="lg" className="font-semibold">
            <Check data-icon="inline-start" />
            Sab Add Karein ({items.reduce((s, i) => s + i.calories, 0)} kcal)
          </Button>
        </div>
      ) : null}
    </div>
  )
}
