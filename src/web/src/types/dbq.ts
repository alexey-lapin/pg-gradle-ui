export type MessageStatus = 'PENDING' | 'PROCESSED'

export interface Message {
  msgId: number
  msgDate: string
  msgCategory: string
  correlationId: string
  payloadDate: string
  payloadId: number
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
  schemaName: string
  queueName: string
}

export interface UserInfo {
  email?: string | null
  givenName?: string | null
  lastName?: string | null
  fullName?: string | null
}

export interface Listener {
  name: string
  queueName: string
  caller: string
  isDown: boolean
  count: number
  lastSuccessfulExecution: string
}

export interface VersionInfo {
  version: string
  gitCommit: string
}
