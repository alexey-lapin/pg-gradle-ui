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
    `${API_BASE}/schemas/:schemaName/payloads/:date/:id`,
    ({ params }) => {
      const { id } = params
      const payload = payloadsByMessage[id as string] || {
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

  http.get(`${API_BASE}/schemas/:schemaName/listeners`, () => {
    return HttpResponse.json([
      {
        name: 'OrderProcessor',
        queueName: 'orders-queue',
        caller: 'com.example.service.OrderService',
        isDown: false,
        count: 1523,
        lastSuccessfulExecution: '2025-10-21T14:30:45Z',
      },
      {
        name: 'EmailNotifier',
        queueName: 'notifications-queue',
        caller: 'com.example.notification.EmailService',
        isDown: false,
        count: 892,
        lastSuccessfulExecution: '2025-10-21T14:29:12Z',
      },
      {
        name: 'PaymentHandler',
        queueName: 'payments-queue',
        caller: 'com.example.payment.PaymentService',
        isDown: true,
        count: 45,
        lastSuccessfulExecution: '2025-10-21T12:15:33Z',
      },
      {
        name: 'InventorySync',
        queueName: 'inventory-sync',
        caller: 'com.example.inventory.SyncService',
        isDown: false,
        count: 3421,
        lastSuccessfulExecution: '2025-10-21T14:31:01Z',
      },
      {
        name: 'AuditLogger',
        queueName: 'audit-logs',
        caller: 'com.example.audit.LogService',
        isDown: true,
        count: 12,
        lastSuccessfulExecution: '2025-10-21T10:42:18Z',
      },
    ])
  }),

  http.get(`${API_BASE}/info/version`, () => {
    return HttpResponse.json({
      version: '1.0.0',
      gitCommit: 'abc1234',
    })
  }),
]
