import { pgTable, serial, text, timestamp, integer, boolean, decimal, unique } from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// Members 테이블
export const members = pgTable('members', {
  id: serial('id').primaryKey(),
  kakaoId: text('kakao_id').unique().notNull(),
  name: text('name').notNull(),
  email: text('email'),
  phone: text('phone'),
  position: text('position'), // GK, DF, MF, FW
  jerseyNumber: integer('jersey_number'),
  role: text('role').default('member'), // admin, member
  joinedAt: timestamp('joined_at').defaultNow(),
  isActive: boolean('is_active').default(true),
})

// Events 테이블
export const events = pgTable('events', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  date: timestamp('date').notNull(),
  location: text('location').notNull(),
  description: text('description'),
  imageUrl: text('image_url'),
  maxParticipants: integer('max_participants').default(20),
  feeAmount: integer('fee_amount').default(0),
  createdBy: integer('created_by').references(() => members.id),
  createdAt: timestamp('created_at').defaultNow(),
})

// Event Attendance 테이블
export const eventAttendance = pgTable('event_attendance', {
  id: serial('id').primaryKey(),
  eventId: integer('event_id').notNull().references(() => events.id, { onDelete: 'cascade' }),
  memberId: integer('member_id').notNull().references(() => members.id, { onDelete: 'cascade' }),
  status: text('status').default('pending'), // attending, absent, maybe, pending
  respondedAt: timestamp('responded_at'),
}, (table) => {
  return {
    uniqueEventMember: unique().on(table.eventId, table.memberId),
  }
})

// Records 테이블
export const records = pgTable('records', {
  id: serial('id').primaryKey(),
  eventId: integer('event_id').notNull().references(() => events.id, { onDelete: 'cascade' }),
  memberId: integer('member_id').notNull().references(() => members.id, { onDelete: 'cascade' }),
  goals: integer('goals').default(0),
  assists: integer('assists').default(0),
  shots: integer('shots').default(0),
  shotsOnTarget: integer('shots_on_target').default(0),
  passes: integer('passes').default(0),
  passesSuccess: integer('passes_success').default(0),
  tackles: integer('tackles').default(0),
  interceptions: integer('interceptions').default(0),
  fouls: integer('fouls').default(0),
  yellowCards: integer('yellow_cards').default(0),
  redCards: integer('red_cards').default(0),
  minutesPlayed: integer('minutes_played').default(0),
  rating: decimal('rating', { precision: 3, scale: 1 }), // 0.0 ~ 10.0
}, (table) => {
  return {
    uniqueEventMember: unique().on(table.eventId, table.memberId),
  }
})

// Dues 테이블
export const dues = pgTable('dues', {
  id: serial('id').primaryKey(),
  period: text('period').notNull(), // '2025-08', '2025-Q3', '2025'
  type: text('type').notNull(), // monthly, quarterly, yearly, special
  amount: integer('amount').notNull(),
  description: text('description'),
  dueDate: timestamp('due_date').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
})

// Fee Payments 테이블
export const feePayments = pgTable('fee_payments', {
  id: serial('id').primaryKey(),
  dueId: integer('due_id').references(() => dues.id),
  memberId: integer('member_id').references(() => members.id),
  amount: integer('amount').notNull(),
  paidAt: timestamp('paid_at').defaultNow(),
  status: text('status').default('completed'), // completed, pending, failed, refunded
  method: text('method'), // bank_transfer, cash, kakaopay
  transactionId: text('transaction_id'), // 외부 거래 ID
  notes: text('notes'),
})

// Relations
export const membersRelations = relations(members, ({ many }) => ({
  eventAttendances: many(eventAttendance),
  records: many(records),
  feePayments: many(feePayments),
  createdEvents: many(events),
}))

export const eventsRelations = relations(events, ({ one, many }) => ({
  creator: one(members, {
    fields: [events.createdBy],
    references: [members.id],
  }),
  attendances: many(eventAttendance),
  records: many(records),
}))

export const eventAttendanceRelations = relations(eventAttendance, ({ one }) => ({
  event: one(events, {
    fields: [eventAttendance.eventId],
    references: [events.id],
  }),
  member: one(members, {
    fields: [eventAttendance.memberId],
    references: [members.id],
  }),
}))

export const recordsRelations = relations(records, ({ one }) => ({
  event: one(events, {
    fields: [records.eventId],
    references: [events.id],
  }),
  member: one(members, {
    fields: [records.memberId],
    references: [members.id],
  }),
}))

export const duesRelations = relations(dues, ({ many }) => ({
  payments: many(feePayments),
}))

export const feePaymentsRelations = relations(feePayments, ({ one }) => ({
  due: one(dues, {
    fields: [feePayments.dueId],
    references: [dues.id],
  }),
  member: one(members, {
    fields: [feePayments.memberId],
    references: [members.id],
  }),
}))

// Type exports
export type Member = typeof members.$inferSelect
export type NewMember = typeof members.$inferInsert
export type Event = typeof events.$inferSelect
export type NewEvent = typeof events.$inferInsert
export type EventAttendance = typeof eventAttendance.$inferSelect
export type NewEventAttendance = typeof eventAttendance.$inferInsert
export type Record = typeof records.$inferSelect
export type NewRecord = typeof records.$inferInsert
export type Due = typeof dues.$inferSelect
export type NewDue = typeof dues.$inferInsert
export type FeePayment = typeof feePayments.$inferSelect
export type NewFeePayment = typeof feePayments.$inferInsert