export type MessageStatus = 'PENDING' | 'PROCESSED'

export interface Message {
  msgId: number
  msgDate: string
  msgCategory: string
  correlationId: string
  status: MessageStatus
  msgHeaders: Record<string, string>
}

export interface MessagesResponse {
  content: Message[]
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
