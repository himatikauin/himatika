// Pintu masuk tunggal untuk seluruh akses data HIMATIKA.
// Implementasi dipecah per domain di ./api/*; impor cukup dari berkas ini.
import { isSupabaseConfigured } from './supabase'
import {
  fallbackSettings,
  fallbackEvents,
  fallbackExplores,
  fallbackUkb,
  fallbackDepartments,
  fallbackMembers,
  fallbackPrograms,
} from '../data/fallback'
import { selectSettings } from './api/settings'
import { selectEvents, selectEventBySlug } from './api/events'
import { selectExplores } from './api/explores'
import { selectUkb } from './api/ukb'
import { selectDepartments, selectMembers } from './api/organization'
import { selectPrograms } from './api/programs'
import { buildHomeStats } from './api/stats'

export { UPLOAD_FOLDERS, uploadImage, removeMediaFiles } from './api/shared'
export { SOCIAL_PLATFORMS, fetchAdminSettings, saveSettings } from './api/settings'
export {
  EVENT_STATUSES,
  todayJakarta,
  isUpcoming,
  canRegister,
  canVolunteer,
  slugify,
  groupEvents,
  fetchAdminEvents,
  saveEvent,
  removeEvent,
} from './api/events'
export {
  EXPLORE_STATUSES,
  EXPLORE_GRID,
  EXPLORE_PAGE_SIZE,
  exploreCategories,
  filterExplores,
  fetchAdminExplores,
  saveExplore,
  removeExplore,
} from './api/explores'
export { fetchAdminUkb, saveUkb, removeUkb } from './api/ukb'
export {
  DEPARTMENT_KINDS,
  POSITION_PRESETS,
  positionRank,
  sortMembers,
  buildProfile,
  groupMembers,
  fetchAdminDepartments,
  saveDepartment,
  removeDepartment,
  fetchAdminMembers,
  saveMember,
  removeMember,
} from './api/organization'
export {
  PROGRAM_STATUSES,
  PROGRAM_STATUS_LABELS,
  fetchAdminPrograms,
  saveProgram,
  removeProgram,
} from './api/programs'
export { fetchDashboardStats } from './api/dashboard'
export { buildHomeStats } from './api/stats'

// Pembacaan publik satuan (hanya konten yang boleh dilihat publik).
export const fetchSiteSettings = selectSettings
export const fetchEvents = selectEvents
export const fetchExplores = selectExplores
export const fetchUkb = selectUkb
export const fetchDepartments = selectDepartments
export const fetchMembers = selectMembers
export const fetchPrograms = selectPrograms

// Detail satu acara untuk halaman /acara/:slug. Memakai data cadangan bila Supabase tidak tersedia.
export async function fetchEventBySlug(slug) {
  const fromFallback = () => fallbackEvents.find(e => e.slug === slug) || null
  if (!isSupabaseConfigured) return fromFallback()
  try {
    return await selectEventBySlug(slug)
  } catch (error) {
    console.error('Gagal memuat detail acara, memakai data cadangan:', error)
    return fromFallback()
  }
}

function fallbackContent(source) {
  return {
    settings: fallbackSettings,
    events: fallbackEvents,
    explores: fallbackExplores,
    ukb: fallbackUkb,
    departments: fallbackDepartments,
    members: fallbackMembers,
    programs: fallbackPrograms,
    homeStats: buildHomeStats(fallbackSettings),
    source,
  }
}

// Satu panggilan untuk seluruh situs publik.
// source = 'supabase' bila data dari database, 'fallback' bila memakai data bawaan.
export async function fetchSiteContent() {
  if (!isSupabaseConfigured) return fallbackContent('fallback')
  try {
    const [settings, events, explores, ukb, departments, members, programs] = await Promise.all([
      selectSettings(),
      selectEvents(),
      selectExplores(),
      selectUkb(),
      selectDepartments(),
      selectMembers(),
      selectPrograms(),
    ])
    const resolved = settings || fallbackSettings
    return { settings: resolved, events, explores, ukb, departments, members, programs, homeStats: buildHomeStats(resolved), source: 'supabase' }
  } catch (error) {
    console.error('Gagal memuat konten dari Supabase, memakai data cadangan:', error)
    return fallbackContent('fallback')
  }
}
