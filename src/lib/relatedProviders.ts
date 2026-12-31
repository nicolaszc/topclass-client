import type { Provider } from '@/interfaces/provider'

function shuffle<T>(input: T[]): T[] {
  const arr = input.slice()
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = arr[i]
    arr[i] = arr[j]
    arr[j] = tmp
  }
  return arr
}

/**
 * Selects related providers in 3 tiers:
 * 1. Maximum priority providers (`relatedPriority === true`), shuffled among themselves.
 * 2. Similar profiles scored by location, categories, price band, availability & rank (with jitter).
 * 3. Random fill from the remaining pool until `limit` items are reached.
 */
export function selectRelatedProviders(
  current: Provider,
  pool: Provider[],
  limit = 7
): Provider[] {
  const others = pool.filter((p) => p.id !== current.id)
  if (others.length <= limit) {
    const priority = shuffle(others.filter((p) => p.relatedPriority))
    const rest = shuffle(others.filter((p) => !p.relatedPriority))
    return [...priority, ...rest].slice(0, limit)
  }

  const picked: Provider[] = []
  const pickedIds = new Set<number>()

  const pushUnique = (item: Provider) => {
    if (picked.length >= limit || pickedIds.has(item.id)) return
    pickedIds.add(item.id)
    picked.push(item)
  }

  // Tier 1: Max priority (freemium / paid boost)
  const priorityPool = shuffle(others.filter((p) => Boolean(p.relatedPriority)))
  for (const item of priorityPool) {
    pushUnique(item)
  }
  if (picked.length >= limit) return picked

  // Tier 2: Similarity scoring with subtle randomization
  const currentLocation = (current.location || '').trim().toLowerCase()
  const currentCats = new Set(
    (Array.isArray(current.categories) ? current.categories : []).map((c) => c.toLowerCase())
  )
  const currentPrice = typeof current.priceFrom === 'number' && current.priceFrom > 0 ? current.priceFrom : 0

  const remaining = others.filter((p) => !pickedIds.has(p.id))
  const scored = remaining.map((candidate) => {
    let score = 0

    if (currentLocation && (candidate.location || '').trim().toLowerCase() === currentLocation) {
      score += 40
    }

    if (currentCats.size > 0 && Array.isArray(candidate.categories)) {
      for (const cat of candidate.categories) {
        if (currentCats.has(cat.toLowerCase())) {
          score += 15
        }
      }
    }

    if (currentPrice > 0 && typeof candidate.priceFrom === 'number' && candidate.priceFrom > 0) {
      const ratio = Math.abs(candidate.priceFrom - currentPrice) / currentPrice
      if (ratio <= 0.25) {
        score += 20
      } else if (ratio <= 0.45) {
        score += 10
      }
    }

    if (candidate.availability === 'green') score += 8
    if (candidate.featured) score += 6
    if (candidate.rank) score += candidate.rank * 2

    score += Math.random() * 14
    return { candidate, score }
  })

  const similar = scored
    .filter((entry) => entry.score > 15)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.max(limit * 2, 10))
    .map((entry) => entry.candidate)

  for (const item of shuffle(similar)) {
    pushUnique(item)
  }
  if (picked.length >= limit) return picked

  // Tier 3: Random fill
  const fallbackPool = shuffle(remaining.filter((p) => !pickedIds.has(p.id)))
  for (const item of fallbackPool) {
    pushUnique(item)
  }

  return picked
}
