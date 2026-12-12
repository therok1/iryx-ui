import localSearchIndex from '@localSearchIndex'
import MiniSearch from 'minisearch'

export interface Section {
  id: string
  title: string
  titles: string[]
  text: string
}

let index: Promise<MiniSearch<Section>> | undefined

export function loadIndex(): Promise<MiniSearch<Section>> {
  index ??= localSearchIndex.root().then((module: { default: string }) =>
    MiniSearch.loadJSON<Section>(module.default, {
      fields: ['title', 'titles', 'text'],
      storeFields: ['title', 'titles', 'text'],
      searchOptions: { fuzzy: 0.2, prefix: true, boost: { title: 4, text: 2, titles: 1 } },
    }),
  )
  return index
}

function termPattern(terms: string[]): RegExp | undefined {
  const escaped = terms.filter(Boolean).map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  return escaped.length ? new RegExp(`\\b(?:${escaped.join('|')})[\\p{L}\\p{N}]*`, 'giu') : undefined
}

export function excerpt(text: string, terms: string[], length = 180): string {
  const first = termPattern(terms)?.exec(text)?.index ?? 0
  const start = first > 40 ? text.lastIndexOf(' ', first - 30) + 1 : 0
  const slice = text.slice(start, start + length).trim()
  return `${start > 0 ? '…' : ''}${slice}${start + length < text.length ? '…' : ''}`
}

export function markTerms(text: string, terms: string[]): { text: string, match: boolean }[] {
  const pattern = termPattern(terms)
  if (!pattern)
    return [{ text, match: false }]
  const parts: { text: string, match: boolean }[] = []
  let last = 0
  for (const found of text.matchAll(pattern)) {
    parts.push({ text: text.slice(last, found.index), match: false }, { text: found[0], match: true })
    last = found.index + found[0].length
  }
  parts.push({ text: text.slice(last), match: false })
  return parts.filter(part => part.text)
}
