import { useSyncExternalStore } from 'react'
import { en, ja, ko, type MessageKey } from './messages.ts'

export type { MessageKey }

const dictionaries = { ko, ja, en }
export type Lang = keyof typeof dictionaries
export const LANGS: [Lang, string][] = [
  ['ko', '한국어'],
  ['ja', '日本語'],
  ['en', 'English'],
]

/** 기기 언어가 한국어·일본어·영어가 아니면 영어 */
export function pickLang(language: string): Lang {
  const base = language.slice(0, 2).toLowerCase()
  return base === 'ko' || base === 'ja' ? base : 'en'
}

let current: Lang = 'en'
const listeners = new Set<() => void>()

export function setLang(next: Lang) {
  current = next
  document.documentElement.lang = next
  document.title = t('title')
  listeners.forEach((l) => l())
}

/** 언어가 바뀌면 이 훅을 쓴 컴포넌트(와 그 자식)가 다시 그려진다 */
export function useLang() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => current,
  )
}

export function t(key: MessageKey, vars: Record<string, string> = {}) {
  return dictionaries[current][key].replace(/\{(\w+)\}/g, (_, name: string) => vars[name] ?? '')
}
