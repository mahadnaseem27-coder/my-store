export type Gender = 'male' | 'female'

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active'

export type GoalType = 'lose' | 'gain'

export interface Profile {
  weight: number // kg
  height: number // cm
  age: number
  gender: Gender
  activity: ActivityLevel
  goal: GoalType
}

export interface Targets {
  calories: number
  protein: number // grams
  carbs: number // grams
  fat: number // grams
}

export interface FoodEntry {
  id: string
  date: string // YYYY-MM-DD
  name: string
  quantity: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface WorkoutEntry {
  id: string
  date: string // YYYY-MM-DD
  name: string
  sets: number
  reps: number
  weight: number // kg
}

export const ACTIVITY_FACTORS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
}

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sedentary — Kam ya bilkul exercise nahi',
  light: 'Light — Hafte 1-3 din halki exercise',
  moderate: 'Moderate — Hafte 3-5 din exercise',
  active: 'Active — Hafte 6-7 din exercise',
  very_active: 'Very Active — Roz sakht physical kaam',
}

/**
 * Mifflin-St Jeor BMR + activity factor (TDEE), then goal adjustment.
 * Returns daily calorie + macro targets.
 */
export function calculateTargets(profile: Profile): Targets {
  const { weight, height, age, gender, activity, goal } = profile

  const bmr =
    gender === 'male'
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161

  const tdee = bmr * ACTIVITY_FACTORS[activity]

  // Lose weight: ~500 kcal deficit. Gain muscle: ~300 kcal surplus.
  const calories = Math.round(goal === 'lose' ? tdee - 500 : tdee + 300)

  // Protein: higher for muscle gain / preservation.
  const proteinPerKg = goal === 'gain' ? 2.0 : 1.8
  const protein = Math.round(weight * proteinPerKg)

  // Fat ~25% of calories (9 kcal/g).
  const fat = Math.round((calories * 0.25) / 9)

  // Remaining calories from carbs (4 kcal/g).
  const carbCalories = calories - protein * 4 - fat * 9
  const carbs = Math.max(0, Math.round(carbCalories / 4))

  return { calories, protein, carbs, fat }
}

export const DEFAULT_TARGETS: Targets = {
  calories: 2000,
  protein: 120,
  carbs: 220,
  fat: 60,
}
