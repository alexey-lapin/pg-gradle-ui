import type { Listener, Message, MessageStatus, Page, Queue, UserInfo, VersionInfo } from '@/types/dbq'

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api/dbq/admin'

async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`)
  }

  return response.json()
}

export async function getSchemas(): Promise<string[]> {
  return fetchApi<string[]>(`${API_BASE}/schemas`)
}

export async function getQueues(schemaName: string): Promise<Queue[]> {
  return fetchApi<Queue[]>(`${API_BASE}/schemas/${schemaName}/queues`)
}

export async function getMessages(
  schemaName: string,
  queueName: string,
  page: number = 0,
  size: number = 10,
  filter?: string,
): Promise<Page<Message>> {
  const params = new URLSearchParams({
    page: page.toString(),
    size: size.toString(),
  })
  if (filter) {
    params.append('filter', filter)
  }
  return fetchApi<Page<Message>>(
    `${API_BASE}/schemas/${schemaName}/queues/${queueName}?${params.toString()}`,
  )
}

export async function getMessagePayload(
  schemaName: string,
  date: string,
  id: number,
): Promise<unknown> {
  return fetchApi<unknown>(
    `${API_BASE}/schemas/${schemaName}/payloads/${date}/${id}`,
  )
}

export async function updateMessageStatus(
  schemaName: string,
  queueName: string,
  msgDate: string,
  msgId: number,
  status: MessageStatus,
): Promise<void> {
  await fetch(`${API_BASE}/schemas/${schemaName}/queues/${queueName}/${msgDate}/${msgId}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status }),
  })
}

export async function getUserInfo(): Promise<UserInfo> {
  return fetchApi<UserInfo>(`${API_BASE}/info/user`)
}

export async function getVersionInfo(): Promise<VersionInfo> {
  return fetchApi<VersionInfo>(`${API_BASE}/info/version`)
}

export async function getListeners(schemaName: string): Promise<Listener[]> {
  return fetchApi<Listener[]>(`${API_BASE}/schemas/${schemaName}/listeners`)
}
