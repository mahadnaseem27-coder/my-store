import { generateText, Output } from 'ai'
import { z } from 'zod'

export const maxDuration = 30

const itemSchema = z.object({
  name: z.string().describe('Short food name, keep the language the user used'),
  quantity: z.string().describe('Estimated quantity, e.g. "2 roti", "1 cup"'),
  calories: z.number().describe('Estimated calories (kcal) for this item'),
  protein: z.number().describe('Estimated protein in grams'),
  carbs: z.number().describe('Estimated carbohydrates in grams'),
  fat: z.number().describe('Estimated fat in grams'),
})

const responseSchema = z.object({
  items: z.array(itemSchema),
})

export type ScannedItem = z.infer<typeof itemSchema>

export async function POST(req: Request) {
  try {
    const { text } = (await req.json()) as { text?: string }

    if (!text || !text.trim()) {
      return Response.json({ error: 'Food description khali hai.' }, { status: 400 })
    }

    const { output } = await generateText({
      model: 'openai/gpt-5-mini',
      system:
        'You are a nutrition estimation assistant for a Pakistani/South Asian audience. ' +
        'The user describes what they ate in a mix of Urdu (often roman/English script) and English, ' +
        'e.g. "2 roti, chicken salan, 1 boiled egg". Break the description into individual food items ' +
        'and estimate realistic calories and macros (protein, carbs, fat) for each item based on typical ' +
        'desi serving sizes. Always return numbers (never null). Round to whole numbers. ' +
        'If a quantity is not given, assume 1 standard serving.',
      prompt: text,
      output: Output.object({ schema: responseSchema }),
    })

    return Response.json(output)
  } catch (err) {
    console.log('[v0] scan-food error:', err)
    return Response.json(
      { error: 'AI scan fail ho gaya. Dobara try karein.' },
      { status: 500 },
    )
  }
}
