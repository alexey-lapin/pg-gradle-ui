import { http, HttpResponse } from 'msw'
import { schemas, queuesBySchema, messagesByQueue, payloadsByMessage } from './data'

const API_BASE = '/api/dbq/admin'

export const handlers = [
  http.get(`${API_BASE}/schemas`, () => {
    return HttpResponse.json(schemas)
  }),

  http.get(`${API_BASE}/schemas/:schemaName/queues`, ({ params }) => {
    const { schemaName } = params
    const queues = queuesBySchema[schemaName as string] || []
    return HttpResponse.json(queues)
  }),

  http.get(`${API_BASE}/schemas/:schemaName/queues/:queueName`, ({ params, request }) => {
    const { queueName } = params
    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '0')
    const size = parseInt(url.searchParams.get('size') || '10')

    const allMessages = messagesByQueue[queueName as string] || []
    const start = page * size
    const end = start + size
    const content = allMessages.slice(start, end)

    return HttpResponse.json({
      content,
      totalElements: allMessages.length,
      totalPages: Math.ceil(allMessages.length / size),
      size,
      number: page,
    })
  }),

  http.get(
    `${API_BASE}/schemas/:schemaName/queues/:queueName/:msgDate/:msgId/payload`,
    ({ params }) => {
      const { msgId } = params
      const payload = payloadsByMessage[msgId as string] || {
        message: 'Sample payload data',
        timestamp: new Date().toISOString(),
        data: {
          key1: 'value1',
          key2: 'value2',
          nested: {
            field1: 123,
            field2: 'test',
          },
        },
      }
      return HttpResponse.json(payload)
    },
  ),

  http.put(
    `${API_BASE}/schemas/:schemaName/queues/:queueName/:msgDate/:msgId/status`,
    async ({ params, request }) => {
      const { queueName, msgId } = params
      const body = (await request.json()) as { status: string }

      const messages = messagesByQueue[queueName as string] || []
      const message = messages.find((m) => m.msgId === parseInt(msgId as string))

      if (message) {
        message.status = body.status as 'PENDING' | 'PROCESSED'
      }

      return HttpResponse.json({ success: true })
    },
  ),

  http.get(`${API_BASE}/info/user`, () => {
    return HttpResponse.json({
      email: 'john.doe@example.com',
      givenName: 'John',
      lastName: 'Doe',
      fullName: 'John Doe',
    })
  }),
]
