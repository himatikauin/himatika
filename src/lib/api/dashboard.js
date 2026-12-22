import { client, unwrap } from './shared'
import { isUpcoming } from './events'

// Ringkasan angka untuk Dashboard admin.
export async function fetchDashboardStats() {
  const sb = client()
  const [events, explores, ukb, members, departments, programs, settings] = await Promise.all([
    sb.from('events').select('status, event_date'),
    sb.from('explores').select('status'),
    sb.from('ukb').select('id'),
    sb.from('org_members').select('id'),
    sb.from('departments').select('id'),
    sb.from('programs').select('status'),
    sb.from('site_settings').select('updated_at').eq('id', 1).maybeSingle(),
  ])
  const eventRows = unwrap(events) || []
  const exploreRows = unwrap(explores) || []
  const count = (rows, status) => rows.filter(r => r.status === status).length

  return {
    events: {
      total: eventRows.length,
      active: count(eventRows, 'active'),
      archived: count(eventRows, 'archived'),
      upcoming: eventRows.filter(r => r.status === 'active' && isUpcoming({ eventDate: r.event_date })).length,
    },
    explores: {
      total: exploreRows.length,
      published: count(exploreRows, 'published'),
      draft: count(exploreRows, 'draft'),
    },
    ukb: (unwrap(ukb) || []).length,
    members: (unwrap(members) || []).length,
    departments: (unwrap(departments) || []).length,
    programs: {
      total: (unwrap(programs) || []).length,
      done: (unwrap(programs) || []).filter(p => p.status === 'done').length,
    },
    settingsUpdatedAt: unwrap(settings)?.updated_at ?? null,
  }
}
