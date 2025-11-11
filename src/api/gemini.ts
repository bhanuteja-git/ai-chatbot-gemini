
import { Message } from '../types'

// Reads Vite env vars
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined
const MODEL = (import.meta.env.VITE_GEMINI_MODEL as string | undefined) ?? 'gemini-2.5-flash' // default per assignment

export async function callGemini(messages: Message[]): Promise<string> {
  if (!API_KEY) {
    throw new Error('Missing VITE_GEMINI_API_KEY. Create a .env file with your API key.')
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`

  const contents = messages.map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }]
  }))

  const payload = {
    contents
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Gemini API error (${res.status}): ${text}`)
  }

  const data = await res.json()
  // Try to be resilient across minor API variations
  const firstCandidate = data?.candidates?.[0]
  const part = firstCandidate?.content?.parts?.[0]?.text
  if (typeof part === 'string' && part.length > 0) {
    return part
  }

  // Fallback paths
  const text = firstCandidate?.content?.parts?.map((p: any) => p?.text).filter(Boolean).join('\n')
  if (text) return text

  throw new Error('No text content returned by model.')
}
