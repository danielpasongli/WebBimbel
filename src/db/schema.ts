// Model data Web Bimbel SKD — mengikuti PRD v1.0 §12.
// Uang disimpan sebagai integer rupiah; semua waktu disimpan sebagai timestamptz (UTC).
import {
  pgTable, pgEnum, text, integer, boolean, timestamp, jsonb, uniqueIndex, index,
} from "drizzle-orm/pg-core";
import { randomUUID } from "node:crypto";

const id = () => text("id").primaryKey().$defaultFn(() => randomUUID());
const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" });
const createdAt = () => ts("created_at").notNull().defaultNow();
const updatedAt = () => ts("updated_at").notNull().defaultNow().$onUpdate(() => new Date());

// ============ Enum ============
export const roleEnum = pgEnum("role", ["SUPERADMIN", "OWNER", "STUDENT"]);
export const userStatusEnum = pgEnum("user_status", ["ACTIVE", "SUSPENDED", "DEACTIVATED"]);
export const tokenTypeEnum = pgEnum("token_type", ["VERIFY_EMAIL", "RESET_PASSWORD"]);
export const publishStatusEnum = pgEnum("publish_status", ["DRAFT", "PUBLISHED", "ARCHIVED"]);
export const orderStatusEnum = pgEnum("order_status", ["AWAITING_PAYMENT", "PAID", "EXPIRED", "CANCELLED"]);
export const paymentStatusEnum = pgEnum("payment_status", ["PENDING", "SUCCEEDED", "FAILED", "EXPIRED"]);
export const entitlementStatusEnum = pgEnum("entitlement_status", ["PENDING_ACTIVATION", "ACTIVE", "EXPIRED", "SUSPENDED", "REVOKED"]);
export const refundStatusEnum = pgEnum("refund_status", ["REQUESTED", "APPROVED", "PROCESSING", "SUCCEEDED", "FAILED", "REJECTED"]);
export const reviewTypeEnum = pgEnum("review_type", ["SELF_CHECKED", "INDEPENDENTLY_REVIEWED"]);
export const profileStatusEnum = pgEnum("profile_status", ["VERIFIED", "HISTORICAL", "PENDING_SOURCE_VERIFICATION"]);
export const attemptStatusEnum = pgEnum("attempt_status", ["CREATED", "IN_PROGRESS", "FINALIZED", "SCORED"]);

export type Role = (typeof roleEnum.enumValues)[number];

// ============ Identitas & akses ============
export const users = pgTable("users", {
  id: id(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("STUDENT"),
  status: userStatusEnum("status").notNull().default("ACTIVE"),
  emailVerifiedAt: ts("email_verified_at"),
  track: text("track"),
  isAdult: boolean("is_adult").notNull().default(true),
  mfaSecret: text("mfa_secret"),
  mfaEnabled: boolean("mfa_enabled").notNull().default(false),
  failedLogins: integer("failed_logins").notNull().default(0),
  lockedUntil: ts("locked_until"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const sessions = pgTable("sessions", {
  id: id(),
  tokenHash: text("token_hash").notNull().unique(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  mfaPassed: boolean("mfa_passed").notNull().default(false),
  expiresAt: ts("expires_at").notNull(),
  revokedAt: ts("revoked_at"),
  userAgent: text("user_agent"),
  createdAt: createdAt(),
}, (t) => [index("sessions_user_idx").on(t.userId)]);

export const authTokens = pgTable("auth_tokens", {
  id: id(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: tokenTypeEnum("type").notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: ts("expires_at").notNull(),
  usedAt: ts("used_at"),
  createdAt: createdAt(),
});

export const consents = pgTable("consents", {
  id: id(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  purpose: text("purpose").notNull(), // terms | privacy | marketing
  version: text("version").notNull(),
  granted: boolean("granted").notNull(),
  createdAt: createdAt(),
}, (t) => [index("consents_user_idx").on(t.userId, t.purpose)]);

// ============ Katalog & transaksi ============
export const products = pgTable("products", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline"),
  description: text("description").notNull(),
  track: text("track").notNull(),
  features: text("features").notNull().default(""), // satu fitur per baris
  durationDays: integer("duration_days").notNull(),
  examQuota: integer("exam_quota").notNull(),
  classCount: integer("class_count").notNull().default(0),
  refundPolicy: text("refund_policy").notNull(),
  examReference: text("exam_reference").notNull(),
  isFree: boolean("is_free").notNull().default(false),
  status: publishStatusEnum("status").notNull().default("DRAFT"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const priceVersions = pgTable("price_versions", {
  id: id(),
  productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: createdAt(),
});

export const orders = pgTable("orders", {
  id: id(),
  code: text("code").notNull().unique(),
  userId: text("user_id").notNull().references(() => users.id),
  status: orderStatusEnum("status").notNull().default("AWAITING_PAYMENT"),
  totalAmount: integer("total_amount").notNull(),
  idempotencyKey: text("idempotency_key").notNull(),
  paidAt: ts("paid_at"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  uniqueIndex("orders_user_idem_uq").on(t.userId, t.idempotencyKey),
  index("orders_user_status_idx").on(t.userId, t.status),
]);

export const orderLines = pgTable("order_lines", {
  id: id(),
  orderId: text("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: text("product_id").notNull().references(() => products.id),
  priceVersionId: text("price_version_id").notNull().references(() => priceVersions.id),
  productSnapshot: jsonb("product_snapshot").notNull(),
  amount: integer("amount").notNull(),
  durationDays: integer("duration_days").notNull(),
  examQuota: integer("exam_quota").notNull(),
});

export const paymentAttempts = pgTable("payment_attempts", {
  id: id(),
  orderId: text("order_id").notNull().references(() => orders.id),
  provider: text("provider").notNull(),
  providerRef: text("provider_ref").notNull().unique(),
  status: paymentStatusEnum("status").notNull().default("PENDING"),
  amount: integer("amount").notNull(),
  snapToken: text("snap_token"),
  redirectUrl: text("redirect_url"),
  paidAt: ts("paid_at"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const paymentEvents = pgTable("payment_events", {
  id: id(),
  eventKey: text("event_key").notNull().unique(),
  providerRef: text("provider_ref"),
  orderCode: text("order_code"),
  payload: jsonb("payload").notNull(),
  signatureOk: boolean("signature_ok").notNull(),
  status: text("status").notNull(), // processed | quarantined | ignored | duplicate
  note: text("note"),
  receivedAt: ts("received_at").notNull().defaultNow(),
}, (t) => [index("payment_events_order_idx").on(t.orderCode)]);

export const entitlements = pgTable("entitlements", {
  id: id(),
  userId: text("user_id").notNull().references(() => users.id),
  productId: text("product_id").notNull().references(() => products.id),
  orderLineId: text("order_line_id").unique().references(() => orderLines.id), // satu grant per order-line
  status: entitlementStatusEnum("status").notNull().default("ACTIVE"),
  source: text("source").notNull(), // order | manual | free
  reason: text("reason"),
  activatedAt: ts("activated_at").notNull().defaultNow(),
  endsAt: ts("ends_at").notNull(),
  examQuota: integer("exam_quota").notNull(),
  quotaUsed: integer("quota_used").notNull().default(0),
  createdAt: createdAt(),
}, (t) => [index("entitlements_user_idx").on(t.userId, t.productId, t.status)]);

export const refunds = pgTable("refunds", {
  id: id(),
  orderId: text("order_id").notNull().references(() => orders.id),
  amount: integer("amount").notNull(),
  status: refundStatusEnum("status").notNull().default("REQUESTED"),
  reason: text("reason").notNull(),
  requestedById: text("requested_by_id").notNull(),
  approvedById: text("approved_by_id"),
  decisionNote: text("decision_note"),
  providerRef: text("provider_ref"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// ============ Pembelajaran ============
export const lessons = pgTable("lessons", {
  id: id(),
  productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  topic: text("topic").notNull(),
  title: text("title").notNull(),
  kind: text("kind").notNull(), // text | pdf | video
  body: text("body").notNull().default(""),
  url: text("url"),
  position: integer("position").notNull().default(0),
  isPreview: boolean("is_preview").notNull().default(false),
  status: publishStatusEnum("status").notNull().default("DRAFT"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const lessonProgress = pgTable("lesson_progress", {
  id: id(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  lessonId: text("lesson_id").notNull().references(() => lessons.id, { onDelete: "cascade" }),
  completedAt: ts("completed_at").notNull().defaultNow(),
}, (t) => [uniqueIndex("lesson_progress_uq").on(t.userId, t.lessonId)]);

export const liveSessions = pgTable("live_sessions", {
  id: id(),
  productId: text("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  teacher: text("teacher").notNull(),
  startsAt: ts("starts_at").notNull(),
  endsAt: ts("ends_at").notNull(),
  meetingUrl: text("meeting_url"),
  recordingUrl: text("recording_url"),
  recordingPublished: boolean("recording_published").notNull().default(false),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

// ============ Bank soal ============
export const questions = pgTable("questions", {
  id: id(),
  subtest: text("subtest").notNull(), // TWK | TIU | TKP
  topic: text("topic").notNull(),
  createdAt: createdAt(),
}, (t) => [index("questions_subtest_topic_idx").on(t.subtest, t.topic)]);

export const questionVersions = pgTable("question_versions", {
  id: id(),
  questionId: text("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  version: integer("version").notNull(),
  stem: text("stem").notNull(),
  explanation: text("explanation").notNull(),
  source: text("source").notNull(),
  rights: text("rights").notNull(),
  status: publishStatusEnum("status").notNull().default("DRAFT"),
  reviewType: reviewTypeEnum("review_type"),
  checklist: jsonb("checklist"),
  hash: text("hash"),
  createdById: text("created_by_id"),
  reviewedById: text("reviewed_by_id"),
  publishedAt: ts("published_at"),
  createdAt: createdAt(),
}, (t) => [
  uniqueIndex("question_versions_uq").on(t.questionId, t.version),
  index("question_versions_status_idx").on(t.status),
]);

export const questionOptions = pgTable("question_options", {
  id: id(),
  questionVersionId: text("question_version_id").notNull().references(() => questionVersions.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  text: text("text").notNull(),
  weight: integer("weight").notNull(), // TWK/TIU: 5 benar, 0 salah. TKP: 1–5
});

// ============ Profil, form, event ============
export type SubtestRule = { code: string; name: string; count: number; max: number; mode: "key" | "weighted"; correctWeight?: number };
export type ThresholdRule =
  | { type: "per_subtest"; min: Record<string, number> }
  | { type: "total_and_subtest"; total: number; min: Record<string, number> };

export const examProfiles = pgTable("exam_profiles", {
  id: id(),
  code: text("code").notNull(),
  version: integer("version").notNull(),
  name: text("name").notNull(),
  track: text("track").notNull(),
  year: integer("year").notNull(),
  category: text("category").notNull(),
  status: profileStatusEnum("status").notNull(),
  source: text("source").notNull(),
  sourceHash: text("source_hash"),
  subtests: jsonb("subtests").$type<SubtestRule[]>().notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  thresholds: jsonb("thresholds").$type<ThresholdRule>().notNull(),
  accommodation: text("accommodation"),
  verifiedBy: text("verified_by"),
  verifiedAt: ts("verified_at"),
  locked: boolean("locked").notNull().default(false),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("exam_profiles_uq").on(t.code, t.version)]);

export const examForms = pgTable("exam_forms", {
  id: id(),
  profileId: text("profile_id").notNull().references(() => examProfiles.id),
  name: text("name").notNull(),
  kind: text("kind").notNull(), // simulation | practice
  status: publishStatusEnum("status").notNull().default("DRAFT"),
  hash: text("hash"),
  createdAt: createdAt(),
});

export const formItems = pgTable("form_items", {
  id: id(),
  formId: text("form_id").notNull().references(() => examForms.id, { onDelete: "cascade" }),
  questionVersionId: text("question_version_id").notNull().references(() => questionVersions.id),
  position: integer("position").notNull(),
  subtest: text("subtest").notNull(),
  cancelled: boolean("cancelled").notNull().default(false),
}, (t) => [uniqueIndex("form_items_uq").on(t.formId, t.position)]);

export const examEvents = pgTable("exam_events", {
  id: id(),
  title: text("title").notNull(),
  formId: text("form_id").notNull().references(() => examForms.id),
  productId: text("product_id").notNull().references(() => products.id),
  mode: text("mode").notNull(), // competitive | practice
  durationMinutes: integer("duration_minutes").notNull(), // 0 = tanpa timer (latihan)
  opensAt: ts("opens_at").notNull(),
  latestStartAt: ts("latest_start_at").notNull(),
  hardCloseAt: ts("hard_close_at").notNull(),
  releaseAt: ts("release_at").notNull(),
  capacity: integer("capacity").notNull().default(25),
  shuffleOptions: boolean("shuffle_options").notNull().default(true),
  status: publishStatusEnum("status").notNull().default("PUBLISHED"),
  createdAt: createdAt(),
});

// ============ Attempt ============
export type AttemptSnapshot = {
  profile: { id: string; code: string; version: number; name: string; year: number; category: string; status: string; subtests: SubtestRule[]; thresholds: ThresholdRule };
  form: { id: string; name: string; hash: string | null };
  event: { id: string; title: string; mode: string; releaseAt: string; hardCloseAt: string };
  durationMinutes: number;
  entitlement: { id: string; quotaBefore: number } | null;
};

export const attempts = pgTable("attempts", {
  id: id(),
  userId: text("user_id").notNull().references(() => users.id),
  eventId: text("event_id").notNull().references(() => examEvents.id),
  entitlementId: text("entitlement_id").references(() => entitlements.id),
  mode: text("mode").notNull(),
  competitiveKey: text("competitive_key").unique(), // "userId:eventId" untuk competitive
  idempotencyKey: text("idempotency_key").notNull(),
  status: attemptStatusEnum("status").notNull().default("CREATED"),
  startedAt: ts("started_at"),
  deadline: ts("deadline"),
  finalizedAt: ts("finalized_at"),
  finalizeReason: text("finalize_reason"), // manual_submit | deadline_expired
  invalidated: boolean("invalidated").notNull().default(false),
  invalidReason: text("invalid_reason"),
  leaseId: text("lease_id"),
  leaseAt: ts("lease_at"),
  snapshot: jsonb("snapshot").$type<AttemptSnapshot>().notNull(),
  createdAt: createdAt(),
}, (t) => [
  uniqueIndex("attempts_user_idem_uq").on(t.userId, t.idempotencyKey),
  index("attempts_user_event_idx").on(t.userId, t.eventId, t.status),
  index("attempts_status_deadline_idx").on(t.status, t.deadline),
]);

export const attemptQuestions = pgTable("attempt_questions", {
  id: id(),
  attemptId: text("attempt_id").notNull().references(() => attempts.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  formItemId: text("form_item_id").notNull(),
  questionVersionId: text("question_version_id").notNull(),
  subtest: text("subtest").notNull(),
  optionOrder: jsonb("option_order").$type<string[]>().notNull(),
}, (t) => [uniqueIndex("attempt_questions_uq").on(t.attemptId, t.position)]);

export const answers = pgTable("answers", {
  id: id(),
  attemptId: text("attempt_id").notNull().references(() => attempts.id, { onDelete: "cascade" }),
  attemptQuestionId: text("attempt_question_id").notNull().unique().references(() => attemptQuestions.id, { onDelete: "cascade" }),
  optionId: text("option_id"),
  flagged: boolean("flagged").notNull().default(false),
  revision: integer("revision").notNull(),
  payloadHash: text("payload_hash").notNull(),
  acceptedAt: ts("accepted_at").notNull(),
}, (t) => [index("answers_attempt_idx").on(t.attemptId)]);

export const submissions = pgTable("submissions", {
  id: id(),
  attemptId: text("attempt_id").notNull().unique().references(() => attempts.id),
  reason: text("reason").notNull(),
  finalAt: ts("final_at").notNull().defaultNow(),
});

export type SubtestScore = { code: string; score: number; max: number; correct: number; answered: number; total: number };

export const scoreVersions = pgTable("score_versions", {
  id: id(),
  submissionId: text("submission_id").notNull().references(() => submissions.id),
  version: integer("version").notNull(),
  active: boolean("active").notNull().default(true),
  total: integer("total").notNull(),
  maxTotal: integer("max_total").notNull(),
  subtests: jsonb("subtests").$type<SubtestScore[]>().notNull(),
  thresholdStatus: text("threshold_status").notNull(), // met | not_met | not_evaluated
  reason: text("reason").notNull(),
  regradeBatchId: text("regrade_batch_id"),
  createdById: text("created_by_id"),
  createdAt: createdAt(),
}, (t) => [uniqueIndex("score_versions_uq").on(t.submissionId, t.version)]);

export const regradeBatches = pgTable("regrade_batches", {
  id: id(),
  formId: text("form_id").notNull(),
  formItemId: text("form_item_id"),
  action: text("action").notNull(), // cancel_item
  reason: text("reason").notNull(),
  affected: integer("affected").notNull().default(0),
  createdById: text("created_by_id").notNull(),
  createdAt: createdAt(),
});

// ============ Operasi ============
export const supportTickets = pgTable("support_tickets", {
  id: id(),
  userId: text("user_id").notNull().references(() => users.id),
  category: text("category").notNull(), // akademik | teknis | pembayaran | lainnya
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  orderCode: text("order_code"),
  attemptId: text("attempt_id"),
  questionRef: text("question_ref"),
  status: text("status").notNull().default("open"), // open | in_progress | resolved
  resolution: text("resolution"),
  resolvedById: text("resolved_by_id"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const notifications = pgTable("notifications", {
  id: id(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  link: text("link"),
  readAt: ts("read_at"),
  createdAt: createdAt(),
}, (t) => [index("notifications_user_idx").on(t.userId, t.readAt)]);

export const emailOutbox = pgTable("email_outbox", {
  id: id(),
  to: text("to").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  status: text("status").notNull().default("queued"),
  createdAt: createdAt(),
});

export const jobs = pgTable("jobs", {
  id: id(),
  type: text("type").notNull(),
  payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
  dedupKey: text("dedup_key").notNull().unique(),
  status: text("status").notNull().default("pending"), // pending | running | done | failed
  attempts: integer("attempts").notNull().default(0),
  maxAttempts: integer("max_attempts").notNull().default(5),
  runAt: ts("run_at").notNull().defaultNow(),
  lastError: text("last_error"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index("jobs_status_run_idx").on(t.status, t.runAt)]);

export const auditLogs = pgTable("audit_logs", {
  id: id(),
  actorId: text("actor_id"),
  action: text("action").notNull(),
  objectType: text("object_type").notNull(),
  objectId: text("object_id"),
  reason: text("reason"),
  meta: jsonb("meta"),
  createdAt: createdAt(),
}, (t) => [
  index("audit_object_idx").on(t.objectType, t.objectId),
  index("audit_created_idx").on(t.createdAt),
]);

export const analyticsEvents = pgTable("analytics_events", {
  id: id(),
  name: text("name").notNull(),
  dedupKey: text("dedup_key").unique(),
  subject: text("subject"), // pseudonim
  props: jsonb("props"),
  createdAt: createdAt(),
}, (t) => [index("analytics_name_idx").on(t.name, t.createdAt)]);

export const dataRequests = pgTable("data_requests", {
  id: id(),
  userId: text("user_id").notNull().references(() => users.id),
  kind: text("kind").notNull(), // access | correction | deletion
  note: text("note").notNull(),
  status: text("status").notNull().default("open"),
  createdAt: createdAt(),
});
