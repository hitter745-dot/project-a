export type Role = 'admin' | 'manager' | 'member'
export type ResponseStatus = 'available' | 'unavailable' | 'undecided'
export type TaskStatus = 'open' | 'in_progress' | 'done' | 'cancelled'
export type AttendanceStatus = 'present' | 'absent' | 'late'

export interface User {
  id: string
  email: string
  name: string
  avatar_url: string | null
}

export interface Zone {
  id: string
  farm_id: string
  name: string
  crop_type: string | null
  is_active: boolean
}

export interface Task {
  id: string
  farm_id: string
  zone_id: string | null
  title: string
  description: string | null
  task_date: string       // 'YYYY-MM-DD'
  start_time: string | null
  end_time: string | null
  location: string | null
  required_members: number
  status: TaskStatus
  created_by: string
  created_at: string
  updated_at: string
}

export interface TaskResponse {
  id: string
  task_id: string
  farm_id: string
  user_id: string
  status: ResponseStatus
  note: string | null
  created_at: string
  updated_at: string
}

/** Task enriched with aggregated stats for the list view */
export interface TaskWithMeta extends Task {
  zone: Zone | null
  available_count: number
  my_status: ResponseStatus | null
}

export interface TaskResponseWithUser extends TaskResponse {
  user: Pick<User, 'id' | 'name' | 'avatar_url'>
}

/** Task with full response list for the detail view */
export interface TaskDetail extends Task {
  zone: Zone | null
  responses: TaskResponseWithUser[]
}

export interface Membership {
  id: string
  farm_id: string
  user_id: string
  role: Role
  created_at: string
  updated_at: string
}

export interface Farm {
  id: string
  name: string
  description: string | null
  location: string | null
  created_by: string
  created_at: string
  updated_at: string
}

export interface AnonymousPost {
  id: string
  content: string
  created_at: string
}

export interface NutrientRecord {
  id: string
  farm_id: string
  record_date: string
  record_time: string | null
  supply_ec: number | null
  supply_ph: number | null
  drain_ec: number | null
  drain_ph: number | null
  notes: string | null
  created_at: string
}

export interface HarvestRecord {
  id: string
  farm_id: string
  harvest_date: string
  crop_name: string
  quantity: number
  unit: string
  notes: string | null
  created_at: string
}
