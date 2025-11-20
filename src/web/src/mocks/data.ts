import type { Message, MessageStatus, Queue } from '@/types/dbq'

export const schemas = ['public', 'analytics', 'reporting']

export const queuesBySchema: Record<string, Queue[]> = {
  public: [
    { schemaName: 'public', queueName: 'user-events' },
    { schemaName: 'public', queueName: 'notifications' },
    { schemaName: 'public', queueName: 'email-queue' },
  ],
  analytics: [
    { schemaName: 'analytics', queueName: 'event-processing' },
    { schemaName: 'analytics', queueName: 'data-aggregation' },
  ],
  reporting: [
    { schemaName: 'reporting', queueName: 'report-generation' },
    { schemaName: 'reporting', queueName: 'export-queue' },
  ],
}

function generateMessage(
  id: number,
  category: string,
  status: MessageStatus,
  daysAgo: number = 0,
  payloadId: number | null = null,
): Message {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)

  const headerVariations: Record<string, string>[] = [
    {
      'user.id': `user-${Math.floor(Math.random() * 1000)}`,
      'user.name': 'John Doe',
      'request.id': `req-${Math.random().toString(36).substring(7)}`,
      'request.method': 'POST',
      source: 'api-gateway',
      version: '1.0',
    },
    {
      'user.id': `user-${Math.floor(Math.random() * 1000)}`,
      'user.email': 'john.doe.with.a.very.long.email.address@example.com',
      'user.role': 'admin',
      'app.version': '2.3.1',
      'app.environment': 'production',
      source: 'web-app',
    },
    {
      'request.id': `req-${Math.random().toString(36).substring(7)}`,
      'request.method': 'GET',
      'request.path': '/api/v1/users/profile/settings/notifications/preferences',
      'system.hostname': 'server-01.production.us-east-1.example.com',
      'system.pid': String(Math.floor(Math.random() * 10000)),
    },
    {
      'user.id': `user-${Math.floor(Math.random() * 1000)}`,
      'trace.id': `trace-${Math.random().toString(36).substring(7)}-${Math.random().toString(36).substring(7)}`,
      'trace.span': `span-${Math.random().toString(36).substring(7)}`,
      'error.message':
        'An unexpected error occurred while processing the user authentication request',
      version: '1.2',
    },
  ]

  return {
    msgId: id,
    msgDate: date.toISOString().split('T')[0]!,
    msgCategory: category,
    correlationId: `corr-${Math.random().toString(36).substring(7)}`,
    payloadDate: date.toISOString().split('T')[0]!,
    payloadId: payloadId || Math.floor(Math.random() * 100000),
    status,
    msgHeaders: headerVariations[id % headerVariations.length]!,
  }
}

export const messagesByQueue: Record<string, Message[]> = {
  'user-events': [
    generateMessage(1001, 'user.created', 'PROCESSED', 0),
    generateMessage(1002, 'user.updated', 'PENDING', 0),
    generateMessage(1003, 'user.deleted', 'PROCESSED', 1),
    generateMessage(1004, 'user.login', 'PENDING', 1),
    generateMessage(1005, 'user.logout', 'PROCESSED', 2),
    generateMessage(1006, 'user.password_changed', 'PENDING', 2),
    generateMessage(1007, 'user.email_verified', 'PROCESSED', 3),
    generateMessage(1008, 'user.profile_updated', 'PROCESSED', 3),
    generateMessage(1009, 'user.settings_changed', 'PENDING', 4),
    generateMessage(1010, 'user.avatar_uploaded', 'PROCESSED', 4),
  ],
  notifications: [
    generateMessage(2001, 'notification.email', 'PROCESSED', 0),
    generateMessage(2002, 'notification.sms', 'PENDING', 0),
    generateMessage(2003, 'notification.push', 'PROCESSED', 1),
    generateMessage(2004, 'notification.webhook', 'PENDING', 1),
    generateMessage(2005, 'notification.slack', 'PROCESSED', 2),
  ],
  'email-queue': [
    generateMessage(3001, 'email.welcome', 'PROCESSED', 0),
    generateMessage(3002, 'email.password_reset', 'PENDING', 0),
    generateMessage(3003, 'email.verification', 'PROCESSED', 1),
    generateMessage(3004, 'email.newsletter', 'PENDING', 1),
  ],
  'event-processing': [
    generateMessage(4001, 'analytics.pageview', 'PROCESSED', 0),
    generateMessage(4002, 'analytics.click', 'PENDING', 0),
    generateMessage(4003, 'analytics.conversion', 'PROCESSED', 1),
    generateMessage(4004, 'analytics.conversion', 'PROCESSED', 1),
    generateMessage(4005, 'analytics.conversion', 'PROCESSED', 1),
    generateMessage(4006, 'analytics.conversion', 'PROCESSED', 1),
    generateMessage(4007, 'analytics.conversion', 'PROCESSED', 1),
    generateMessage(4008, 'analytics.conversion', 'PROCESSED', 1),
    generateMessage(4009, 'analytics.conversion', 'PROCESSED', 1),
    generateMessage(4010, 'analytics.conversion', 'PROCESSED', 1),
    generateMessage(4011, 'analytics.conversion', 'PROCESSED', 1),
    generateMessage(4012, 'analytics.conversion', 'PROCESSED', 1),
    generateMessage(4013, 'analytics.conversion', 'PROCESSED', 1),
  ],
  'data-aggregation': [
    generateMessage(5001, 'aggregate.daily', 'PROCESSED', 0, 5001),
    generateMessage(5002, 'aggregate.weekly', 'PENDING', 1),
    generateMessage(5002, 'aggregate.weekly', 'PENDING', 1),
    generateMessage(5002, 'aggregate.weekly', 'PENDING', 1),
    generateMessage(5002, 'aggregate.weekly', 'PENDING', 1),
    generateMessage(5002, 'aggregate.weekly', 'PENDING', 1),
    generateMessage(5002, 'aggregate.weekly', 'PENDING', 1),
    generateMessage(5002, 'aggregate.weekly', 'PENDING', 1),
    generateMessage(5002, 'aggregate.weekly', 'PENDING', 1),
    generateMessage(5002, 'aggregate.weekly', 'PENDING', 1),
    generateMessage(5002, 'aggregate.weekly', 'PENDING', 1),
    generateMessage(5002, 'aggregate.weekly', 'PENDING', 1),
    generateMessage(5002, 'aggregate.weekly', 'PENDING', 1),
  ],
  'report-generation': [
    generateMessage(6001, 'report.sales', 'PROCESSED', 0),
    generateMessage(6002, 'report.users', 'PENDING', 0),
    generateMessage(6003, 'report.activity', 'PROCESSED', 1),
  ],
  'export-queue': [
    generateMessage(7001, 'export.csv', 'PENDING', 0),
    generateMessage(7002, 'export.pdf', 'PROCESSED', 0),
  ],
}

export const payloadsByMessage: Record<string, unknown> = {
  '1001': {
    userId: 'usr_123',
    email: 'john.doe@example.com',
    firstName: 'John',
    lastName: 'Doe',
    createdAt: '2025-01-10T10:30:00Z',
  },
  '1002': {
    userId: 'usr_456',
    updates: {
      email: 'jane.smith@example.com',
      phone: '+1234567890',
    },
  },
  '2001': {
    to: 'customer@example.com',
    subject: 'Welcome to our platform',
    template: 'welcome-email',
    variables: {
      name: 'Customer',
      activationLink: 'https://example.com/activate',
    },
  },
  '3001': {
    recipient: 'newuser@example.com',
    emailType: 'welcome',
    body: 'Welcome to our service! We are excited to have you.',
  },
  '5001': {
    recipient: 'newuser@example.com',
    emailType: 'welcome',
    body: 'Welcome to our service! We are excited to have you.',
    qwer1: {
      nested: {
        deeper: {
          key: 'value',
          a: 'b',
          b: 'c',
          c: 'd'
        }
      }
    },
    qwer2: {
      nested: {
        deeper: {
          key: 'value',
          a: 'b',
          b: 'c',
          c: 'd'
        }
      }
    },
    qwer3: {
      nested: {
        deeper: {
          key: 'value',
          a: 'b',
          b: 'c',
          c: 'd'
        }
      }
    },
    qwer4: {
      nested: {
        deeper: {
          key: 'value',
          a: 'b',
          b: 'c',
          c: 'd'
        }
      }
    }
  },
}
