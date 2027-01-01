import http from './http'

export interface JobRun {
  started: string
  duration_ms: number
  trigger: string
  error?: string
}

export interface Job {
  name: string
  schedule: string
  next: string
  running: boolean
  last?: JobRun
}

export const apiJobs = {
  list: (signal?: AbortSignal) => http.get<Job[]>('/admin/jobs', { signal }),
  history: (name: string, signal?: AbortSignal) =>
    http.get<JobRun[]>(`/admin/jobs/${name}/history`, { signal }),
  run: (name: string) => http.post(`/admin/jobs/${name}/run`),
}
