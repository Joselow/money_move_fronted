import { getItem, setItem } from '@/utils/localStorage'

export const LOCAL_STORAGE_DAILY_ACCOUNT_CONFIRM = 'LOCAL_STORAGE_DAILY_ACCOUNT_CONFIRM'

type ConfirmMap = Record<string, true>

function storageKey(accountId: number, date: string): string {
  return `${accountId}:${date}`
}

function readMap(): ConfirmMap {
  const raw = getItem(LOCAL_STORAGE_DAILY_ACCOUNT_CONFIRM)
  if (!raw) return {}
  try {
    const parsed = JSON.parse(raw) as ConfirmMap
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writeMap(map: ConfirmMap): void {
  setItem(LOCAL_STORAGE_DAILY_ACCOUNT_CONFIRM, JSON.stringify(map))
}

export function isDailyAccountConfirmed(accountId: number, date: string): boolean {
  const map = readMap()
  return map[storageKey(accountId, date)] === true
}

export function markDailyAccountConfirmed(accountId: number, date: string): void {
  const map = readMap()
  map[storageKey(accountId, date)] = true
  writeMap(map)
}
