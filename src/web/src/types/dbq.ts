export type MessageStatus = 'PENDING' | 'PROCESSED'

export interface Message {
  msgId: number
  msgDate: string
  msgCategory: string
  correlationId: string
  status: MessageStatus
  msgHeaders: Record<string, string>
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
}

export interface Schema {
  name: string
}

export interface Queue {
  name: string
}

export interface UserInfo {
  email?: string | null
  givenName?: string | null
  lastName?: string | null
  fullName?: string | null
}

export interface Listener {
  listenerName: string
  caller: string
  isDownOrFailing: boolean
  count: number
  lastExecutionTimestamp: string
}

export interface VersionInfo {
  version: string
  gitCommit: string
}
