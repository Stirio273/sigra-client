// TEMPORARY: fictive data for the Reports page (UI demo only).
// To restore real API calls, switch the imports in src/components/itsm/reports/*
// back to "@/services/report.service" and "@/services/application.service".

import type {
  ApplicationRequestStat,
  LastTwoWeeksResponse,
  WeeklyRequestStat,
} from "./report.service"

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms))

// Deterministic pseudo-random generator seeded from a string,
// so the same date range always yields the same numbers.
const seeded = (seed: string) => {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return () => {
    h += 0x6d2b79f5
    let t = h
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const between = (rand: () => number, min: number, max: number) =>
  Math.round(min + rand() * (max - min))

const formatDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

const getMonday = (date: Date) => {
  const d = new Date(date)
  const day = d.getDay()
  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1))
  d.setHours(0, 0, 0, 0)
  return d
}

const getIsoWeek = (date: Date) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return {
    week: Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7),
    year: d.getUTCFullYear(),
  }
}

const daysBetween = (from?: string, to?: string) => {
  if (!from || !to) return 7
  const diff = (new Date(to).getTime() - new Date(from).getTime()) / 86400000
  return Math.max(1, Math.round(diff) + 1)
}

const APPLICATIONS = [
  "Portail RH",
  "ERP Finance",
  "Messagerie",
  "CRM Clients",
  "Intranet",
  "GED",
]

const CLASSES_SERVICES = [
  { idCs: 1, libelle: "Gold" },
  { idCs: 2, libelle: "Silver" },
  { idCs: 3, libelle: "Bronze" },
  { idCs: 4, libelle: "Critique" },
]

export const reportService = {
  getRequestsByApplication: async (from?: string, to?: string): Promise<ApplicationRequestStat[]> => {
    await delay()
    const rand = seeded(`apps-${from}-${to}`)
    const scale = Math.max(1, daysBetween(from, to) / 7)
    const weights = [1.6, 1.3, 1.0, 0.9, 0.6, 0.4]
    const counts = APPLICATIONS.map((_, i) =>
      Math.max(1, Math.round(between(rand, 18, 32) * weights[i] * scale))
    )
    const total = counts.reduce((a, b) => a + b, 0)
    return APPLICATIONS.map((name, i) => ({
      applicationId: i + 1,
      applicationName: name,
      count: counts[i],
      percentage: Math.round((counts[i] / total) * 1000) / 10,
    }))
  },

  getWeeklyRequests: async (from?: string, to?: string): Promise<WeeklyRequestStat[]> => {
    await delay()
    const end = to ? new Date(to) : new Date()
    let cursor = getMonday(from ? new Date(from) : new Date(end.getTime() - 56 * 86400000))
    const result: WeeklyRequestStat[] = []

    while (cursor <= end && result.length < 52) {
      const { week, year } = getIsoWeek(cursor)
      const rand = seeded(`week-${year}-${week}`)
      const count = between(rand, 85, 160)
      const slaReachedCount = Math.round(count * (0.72 + rand() * 0.24))
      result.push({
        weekNumber: week,
        year,
        weekStart: formatDate(cursor),
        count,
        slaReachedCount,
      })
      cursor = new Date(cursor)
      cursor.setDate(cursor.getDate() + 7)
    }
    return result
  },

  getMeanResolutionTime: async (from?: string, to?: string): Promise<number> => {
    await delay()
    const rand = seeded(`mean-${from}-${to}`)
    // Between 3h and 14h, rounded to the minute
    return Math.round((3 + rand() * 11) * 60) / 60
  },

  getSlaCompliance: async (from?: string, to?: string, idClasseService?: number): Promise<number> => {
    await delay()
    const rand = seeded(`sla-${from}-${to}-${idClasseService ?? "all"}`)
    const base = idClasseService === 4 ? 68 : idClasseService === 1 ? 88 : 78
    return Math.round((base + rand() * 12) * 10) / 10
  },

  getLastTwoWeeks: async (): Promise<LastTwoWeeksResponse> => {
    await delay()
    const currentMonday = getMonday(new Date())
    const previousMonday = new Date(currentMonday)
    previousMonday.setDate(previousMonday.getDate() - 7)
    const n = getIsoWeek(currentMonday)
    const nMinus1 = getIsoWeek(previousMonday)

    const countN = 142
    const countNMinus1 = 118
    const slaN = 86.4
    const slaNMinus1 = 81.2

    return {
      from: formatDate(previousMonday),
      to: formatDate(new Date()),
      entries: [
        { weekNumber: n.week, year: n.year, weekStart: formatDate(currentMonday), count: countN, slaRate: slaN },
        { weekNumber: nMinus1.week, year: nMinus1.year, weekStart: formatDate(previousMonday), count: countNMinus1, slaRate: slaNMinus1 },
      ],
      slaRateEvolution: Math.round(((slaN - slaNMinus1) / slaNMinus1) * 1000) / 10,
      ticketCountEvolution: Math.round(((countN - countNMinus1) / countNMinus1) * 1000) / 10,
    }
  },

  getEscalatedTicketsCount: async (_from?: string, _to?: string): Promise<number> => {
    await delay()
    return 27
  },

  getRejectedTicketsCount: async (_from?: string, _to?: string): Promise<number> => {
    await delay()
    return 12
  },
}

export const classeServiceService = {
  getAll: async (): Promise<{ idCs: number; libelle: string }[]> => {
    await delay(200)
    return CLASSES_SERVICES
  },
}
