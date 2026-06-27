'use client'

import { useSyncExternalStore } from 'react'
import {
  calculateTargets,
  DEFAULT_TARGETS,
  type FoodEntry,
  type Profile,
  type Targets,
  type WorkoutEntry,
} from './types'

interface AppState {
  profile: Profile | null
  food: FoodEntry[]
  workouts: WorkoutEntry[]
}

const STORAGE_KEY = 'fittrack:v1'

const EMPTY_STATE: AppState = {
  profile: null,
  food: [],
  workouts: [],
}

let state: AppState = EMPTY_STATE
let hydrated = false
const listeners = new Set<() => void>()

function emit() {
  for (const l of listeners) l()
}

function persist() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota / serialization errors
  }
}

function hydrate() {
  if (hydrated || typeof window === 'undefined') return
  hydrated = true
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>
      state = {
        profile: parsed.profile ?? null,
        food: parsed.food ?? [],
        workouts: parsed.workouts ?? [],
      }
    }
  } catch {
    state = EMPTY_STATE
  }
}

function setState(updater: (prev: AppState) => AppState) {
  state = updater(state)
  persist()
  emit()
}

function subscribe(listener: () => void) {
  hydrate()
  listeners.add(listener)
  // Sync across tabs.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      hydrated = false
      hydrate()
      emit()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function getSnapshot(): AppState {
  hydrate()
  return state
}

function getServerSnapshot(): AppState {
  return EMPTY_STATE
}

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function todayKey(d: Date = new Date()): string {
  // Local date in YYYY-MM-DD
  const tz = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - tz).toISOString().slice(0, 10)
}

// ---- Mutations ----

export function saveProfile(profile: Profile) {
  setState((prev) => ({ ...prev, profile }))
}

export function addFood(entry: Omit<FoodEntry, 'id' | 'date'> & { date?: string }) {
  const full: FoodEntry = {
    id: uid(),
    date: entry.date ?? todayKey(),
    name: entry.name,
    quantity: entry.quantity,
    calories: Math.round(entry.calories) || 0,
    protein: Math.round(entry.protein) || 0,
    carbs: Math.round(entry.carbs) || 0,
    fat: Math.round(entry.fat) || 0,
  }
  setState((prev) => ({ ...prev, food: [full, ...prev.food] }))
}

export function removeFood(id: string) {
  setState((prev) => ({ ...prev, food: prev.food.filter((f) => f.id !== id) }))
}

export function addWorkout(entry: Omit<WorkoutEntry, 'id' | 'date'> & { date?: string }) {
  const full: WorkoutEntry = {
    id: uid(),
    date: entry.date ?? todayKey(),
    name: entry.name,
    sets: entry.sets,
    reps: entry.reps,
    weight: entry.weight,
  }
  setState((prev) => ({ ...prev, workouts: [full, ...prev.workouts] }))
}

export function removeWorkout(id: string) {
  setState((prev) => ({
    ...prev,
    workouts: prev.workouts.filter((w) => w.id !== id),
  }))
}

// ---- Hooks ----

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function useTargets(): Targets {
  const { profile } = useAppState()
  return profile ? calculateTargets(profile) : DEFAULT_TARGETS
}

export function useTodayFood(): FoodEntry[] {
  const { food } = useAppState()
  const key = todayKey()
  return food.filter((f) => f.date === key)
}

export function useDayTotals(date: string = todayKey()) {
  const { food } = useAppState()
  return food
    .filter((f) => f.date === date)
    .reduce(
      (acc, f) => ({
        calories: acc.calories + f.calories,
        protein: acc.protein + f.protein,
        carbs: acc.carbs + f.carbs,
        fat: acc.fat + f.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 },
    )
}

export interface DayBucket {
  date: string
  label: string
  calories: number
}

/** Last 7 days of calorie totals (oldest → newest). */
export function useWeeklyCalories(): DayBucket[] {
  const { food } = useAppState()
  const days: DayBucket[] = []
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = todayKey(d)
    const calories = food
      .filter((f) => f.date === key)
      .reduce((sum, f) => sum + f.calories, 0)
    days.push({ date: key, label: dayNames[d.getDay()], calories })
  }
  return days
}

export function useHasHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => hydrated,
    () => false,
  )
}
