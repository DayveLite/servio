# Servio — Full System Architecture

> **Document Type:** System Design & Architecture Blueprint  
> **Version:** 1.0  
> **Scope:** Full-stack web application — Servio virtual services marketplace

---

## Table of Contents

1. [High-Level Architecture Overview](#1-high-level-architecture-overview)
2. [Technology Stack](#2-technology-stack)
3. [System Components](#3-system-components)
4. [Database Schema](#4-database-schema)
5. [API Structure](#5-api-structure)
6. [Module Breakdown for Development](#6-module-breakdown-for-development)
7. [Real-Time & Communication Layer](#7-real-time--communication-layer)
8. [Payment & Wallet Architecture](#8-payment--wallet-architecture)
9. [Security Architecture](#9-security-architecture)
10. [Scalability & Best Practices](#10-scalability--best-practices)
11. [Infrastructure & Deployment](#11-infrastructure--deployment)
12. [Development Roadmap](#12-development-roadmap)

---

## 1. High-Level Architecture Overview

Servio follows a **layered, service-oriented architecture** with clear separation between the client, API, business logic, and data layers. The system is designed to scale horizontally and can be incrementally migrated to microservices if needed.

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│  Next.js (SSR + CSR)  │  Mobile-responsive  │  PWA-ready       │
└────────────────────────────────┬────────────────────────────────┘
                                 │ HTTPS / WSS
┌────────────────────────────────▼────────────────────────────────┐
│                        API GATEWAY                              │
│     Nginx / Load Balancer  │  Rate Limiting  │  SSL Termination │
└────────────────────────────────┬────────────────────────────────┘
                                 │
┌────────────────────────────────▼────────────────────────────────┐
│                     APPLICATION LAYER                           │
│                                                                 │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────────────┐ │
│  │  REST API   │  │  WebSocket   │  │    Background Jobs     │ │
│  │  (Express)  │  │  Server      │  │    (Bull / Redis)      │ │
│  └──────┬──────┘  └──────┬───────┘  └───────────┬────────────┘ │
│         │                │                        │              │
│  ┌──────▼────────────────▼────────────────────────▼───────────┐ │
│  │                   Service Layer (Business Logic)            │ │
│  │  AuthService │ BookingService │ PaymentService │ ChatService│ │
│  │  SessionService │ NotificationService │ WalletService      │ │
│  └────────────────────────────────────────────────────────────┘ │
└────────────────────────────────┬────────────────────────────────┘
                                 │
┌────────────────────────────────▼────────────────────────────────┐
│                        DATA LAYER                               │
│                                                                 │
│  ┌───────────────┐  ┌──────────────┐  ┌──────────────────────┐ │
│  │  PostgreSQL   │  │   Redis      │  │   File Storage       │ │
│  │  (Primary DB) │  │  (Cache/     │  │   (AWS S3 /          │ │
│  │               │  │   Sessions/  │  │    Cloudinary)       │ │
│  │               │  │   Queues)    │  │                      │ │
│  └───────────────┘  └──────────────┘  └──────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                                 │
┌────────────────────────────────▼────────────────────────────────┐
│                    THIRD-PARTY SERVICES                         │
│  Paystack │ Agora/Twilio │ SendGrid │ Firebase (Push Notifs)   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Technology Stack

| Layer | Technology | Justification |
|-------|-----------|---------------|
| Frontend | Next.js 14 (App Router) | SSR for SEO on professional profiles, CSR for dynamic views, built-in API routes |
| Styling | Tailwind CSS + shadcn/ui | Rapid, consistent UI development |
| State Management | Zustand + React Query | Lightweight global state + server state caching |
| Backend | Node.js + Express.js | Non-blocking I/O, large ecosystem, WebSocket compatibility |
| ORM | Prisma | Type-safe DB queries, easy migrations, schema-as-code |
| Primary DB | PostgreSQL | Relational integrity for financial and booking data |
| Cache / Queue | Redis | Session storage, job queues (Bull), pub/sub for real-time |
| Real-Time | Socket.io | Abstracted WebSocket layer with rooms, fallbacks, reconnection |
| Video/Audio | Agora RTC | Production-grade video SDK, simpler than raw WebRTC |
| Payments | Paystack | African market focus, webhook support, split payments |
| File Storage | AWS S3 / Cloudinary | Profile images, session files, content hub media |
| Email | SendGrid | Transactional email templates, deliverability |
| Job Scheduler | Bull (Redis-backed) | Recurring jobs, delayed notifications, wallet unlock tasks |
| Containerization | Docker + Docker Compose | Reproducible environments across dev/staging/prod |
| CI/CD | GitHub Actions | Automated testing and deployment pipelines |
| Hosting | AWS / Railway / Render | Scalable cloud infrastructure |
| Monitoring | Sentry + Datadog | Error tracking and performance observability |

---

## 3. System Components

### 3.1 Frontend Components

```
/src
├── app/                          # Next.js App Router
│   ├── (public)/                 # Unauthenticated routes
│   │   ├── page.tsx              # Landing page
│   │   ├── professionals/        # Professional discovery
│   │   ├── professionals/[id]/   # Public professional profile
│   │   └── content/              # Content hub (articles)
│   │
│   ├── (auth)/                   # Auth flows
│   │   ├── login/
│   │   ├── register/
│   │   └── verify-email/
│   │
│   ├── (user)/                   # Authenticated user routes
│   │   ├── dashboard/
│   │   ├── bookings/
│   │   ├── sessions/[id]/        # Live session room
│   │   ├── chat/
│   │   └── settings/
│   │
│   ├── (professional)/           # Professional dashboard
│   │   ├── dashboard/
│   │   ├── profile/
│   │   ├── availability/
│   │   ├── earnings/
│   │   └── sessions/
│   │
│   └── (admin)/                  # Admin panel
│       ├── dashboard/
│       ├── professionals/        # Approval queue
│       ├── sessions/
│       ├── payments/
│       └── disputes/
│
├── components/
│   ├── ui/                       # Base UI primitives
│   ├── shared/                   # Cross-role reusable components
│   ├── session/                  # Video/audio/chat session components
│   ├── booking/                  # Booking flow components
│   └── chat/                     # Chat interface components
│
├── lib/
│   ├── api/                      # API client functions
│   ├── socket/                   # Socket.io client setup
│   ├── agora/                    # Agora RTC client setup
│   └── utils/
│
└── store/                        # Zustand stores
    ├── authStore.ts
    ├── chatStore.ts
    └── sessionStore.ts
```

### 3.2 Backend Components

```
/server
├── src/
│   ├── config/
│   │   ├── database.ts           # Prisma client
│   │   ├── redis.ts              # Redis client
│   │   └── env.ts                # Validated env vars (zod)
│   │
│   ├── modules/                  # Feature modules (domain-driven)
│   │   ├── auth/
│   │   ├── users/
│   │   ├── professionals/
│   │   ├── bookings/
│   │   ├── sessions/
│   │   ├── chat/
│   │   ├── payments/
│   │   ├── wallet/
│   │   ├── notifications/
│   │   ├── reviews/
│   │   ├── content/
│   │   ├── admin/
│   │   └── disputes/
│   │
│   ├── middleware/
│   │   ├── authenticate.ts       # JWT verification
│   │   ├── authorize.ts          # Role-based access control
│   │   ├── rateLimiter.ts
│   │   ├── errorHandler.ts
│   │   └── requestLogger.ts
│   │
│   ├── websocket/
│   │   ├── socket.ts             # Socket.io server setup
│   │   ├── handlers/
│   │   │   ├── chatHandler.ts
│   │   │   ├── sessionHandler.ts
│   │   │   └── notificationHandler.ts
│   │   └── middleware/
│   │       └── socketAuth.ts
│   │
│   ├── jobs/                     # Bull queue workers
│   │   ├── emailJob.ts
│   │   ├── walletUnlockJob.ts
│   │   ├── sessionReminderJob.ts
│   │   └── levelRecalcJob.ts
│   │
│   ├── services/                 # External integrations
│   │   ├── paystackService.ts
│   │   ├── agoraService.ts
│   │   ├── emailService.ts
│   │   └── storageService.ts
│   │
│   └── utils/
│       ├── commissionCalculator.ts
│       ├── levelCalculator.ts
│       └── cancellationPolicy.ts
│
└── prisma/
    ├── schema.prisma
    └── migrations/
```

---

## 4. Database Schema

### 4.1 Core Tables

#### `users`
```sql
users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email           VARCHAR(255) UNIQUE NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  role            ENUM('user', 'professional', 'admin') NOT NULL DEFAULT 'user',
  is_verified     BOOLEAN DEFAULT FALSE,
  is_active       BOOLEAN DEFAULT TRUE,
  is_blocked      BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
)
```

#### `user_profiles`
```sql
user_profiles (
  id              UUID PRIMARY KEY,
  user_id         UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  first_name      VARCHAR(100),
  last_name       VARCHAR(100),
  avatar_url      TEXT,
  phone           VARCHAR(30),
  country         VARCHAR(100),
  date_of_birth   DATE,
  gender          ENUM('male', 'female', 'other', 'prefer_not_to_say'),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
)
```

#### `professional_profiles`
```sql
professional_profiles (
  id                  UUID PRIMARY KEY,
  user_id             UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  nickname            VARCHAR(100),
  bio                 TEXT,
  specialty           VARCHAR(255),
  category            ENUM('health_wellness', 'business'),
  sub_category        VARCHAR(100),
  country             VARCHAR(100),
  gender              ENUM('male', 'female', 'other'),
  avatar_url          TEXT,
  session_price       DECIMAL(10, 2) NOT NULL,
  currency            VARCHAR(10) DEFAULT 'NGN',
  session_duration    INTEGER DEFAULT 60,        -- minutes
  level               INTEGER DEFAULT 1,
  approval_status     ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  approval_notes      TEXT,
  approved_at         TIMESTAMPTZ,
  approved_by         UUID REFERENCES users(id),
  avg_rating          DECIMAL(3, 2) DEFAULT 0,
  total_sessions      INTEGER DEFAULT 0,
  commission_rate     DECIMAL(5, 2) DEFAULT 20.00, -- percentage
  is_available        BOOLEAN DEFAULT TRUE,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
)
```

#### `professional_credentials`
```sql
professional_credentials (
  id              UUID PRIMARY KEY,
  professional_id UUID REFERENCES professional_profiles(id) ON DELETE CASCADE,
  credential_type VARCHAR(100),
  title           VARCHAR(255),
  institution     VARCHAR(255),
  year_obtained   INTEGER,
  document_url    TEXT,
  is_verified     BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
)
```

---

### 4.2 Availability & Booking Tables

#### `availability_slots`
```sql
availability_slots (
  id              UUID PRIMARY KEY,
  professional_id UUID REFERENCES professional_profiles(id) ON DELETE CASCADE,
  start_time      TIMESTAMPTZ NOT NULL,
  end_time        TIMESTAMPTZ NOT NULL,
  is_recurring    BOOLEAN DEFAULT FALSE,
  recurrence_rule TEXT,               -- RRULE format
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT no_overlap EXCLUDE USING gist (
    professional_id WITH =,
    tstzrange(start_time, end_time) WITH &&
  )
)
```

#### `bookings`
```sql
bookings (
  id                  UUID PRIMARY KEY,
  user_id             UUID REFERENCES users(id),
  professional_id     UUID REFERENCES professional_profiles(id),
  slot_id             UUID REFERENCES availability_slots(id),
  scheduled_start     TIMESTAMPTZ NOT NULL,
  scheduled_end       TIMESTAMPTZ NOT NULL,
  session_type        ENUM('video', 'audio', 'text') NOT NULL,
  status              ENUM('pending_payment', 'confirmed', 'in_progress',
                           'completed', 'cancelled', 'disputed', 'no_show') DEFAULT 'pending_payment',
  cancellation_reason TEXT,
  cancelled_by        UUID REFERENCES users(id),
  cancelled_at        TIMESTAMPTZ,
  refund_percentage   INTEGER,        -- 0, 50, or 100
  notes               TEXT,           -- user notes to professional
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
)
```

#### `slot_locks`
```sql
slot_locks (
  id              UUID PRIMARY KEY,
  slot_id         UUID REFERENCES availability_slots(id) ON DELETE CASCADE,
  user_id         UUID REFERENCES users(id),
  locked_at       TIMESTAMPTZ DEFAULT NOW(),
  expires_at      TIMESTAMPTZ NOT NULL,         -- 10-minute TTL during payment
  booking_id      UUID REFERENCES bookings(id)
)
```

---

### 4.3 Session Tables

#### `sessions`
```sql
sessions (
  id              UUID PRIMARY KEY,
  booking_id      UUID UNIQUE REFERENCES bookings(id),
  agora_channel   VARCHAR(255) UNIQUE,          -- Agora channel name
  started_at      TIMESTAMPTZ,
  ended_at        TIMESTAMPTZ,
  duration_mins   INTEGER,
  extended_mins   INTEGER DEFAULT 0,
  status          ENUM('waiting', 'active', 'ended', 'abandoned') DEFAULT 'waiting',
  recording_url   TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
)
```

---

### 4.4 Chat Tables

#### `conversations`
```sql
conversations (
  id              UUID PRIMARY KEY,
  user_id         UUID REFERENCES users(id),
  professional_id UUID REFERENCES professional_profiles(id),
  booking_id      UUID REFERENCES bookings(id),     -- NULL for pre-booking chat
  type            ENUM('pre_booking', 'session', 'post_session'),
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
)
```

#### `messages`
```sql
messages (
  id              UUID PRIMARY KEY,
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id       UUID REFERENCES users(id),
  content         TEXT,
  message_type    ENUM('text', 'file', 'image', 'system') DEFAULT 'text',
  file_url        TEXT,
  is_read         BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
)

-- Index for fast conversation retrieval
CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at DESC);
```

---

### 4.5 Payment & Wallet Tables

#### `payments`
```sql
payments (
  id                  UUID PRIMARY KEY,
  booking_id          UUID REFERENCES bookings(id),
  user_id             UUID REFERENCES users(id),
  professional_id     UUID REFERENCES professional_profiles(id),
  amount              DECIMAL(10, 2) NOT NULL,
  currency            VARCHAR(10) DEFAULT 'NGN',
  paystack_ref        VARCHAR(255) UNIQUE,
  paystack_tx_id      VARCHAR(255),
  commission_amount   DECIMAL(10, 2),
  commission_rate     DECIMAL(5, 2),
  professional_amount DECIMAL(10, 2),
  status              ENUM('pending', 'success', 'failed', 'refunded', 'partial_refund') DEFAULT 'pending',
  refund_amount       DECIMAL(10, 2),
  refunded_at         TIMESTAMPTZ,
  paid_at             TIMESTAMPTZ,
  created_at          TIMESTAMPTZ DEFAULT NOW()
)
```

#### `wallets`
```sql
wallets (
  id                  UUID PRIMARY KEY,
  professional_id     UUID UNIQUE REFERENCES professional_profiles(id),
  pending_balance     DECIMAL(10, 2) DEFAULT 0.00,   -- session not yet completed
  available_balance   DECIMAL(10, 2) DEFAULT 0.00,   -- ready to withdraw
  total_earned        DECIMAL(10, 2) DEFAULT 0.00,
  total_withdrawn     DECIMAL(10, 2) DEFAULT 0.00,
  currency            VARCHAR(10) DEFAULT 'NGN',
  updated_at          TIMESTAMPTZ DEFAULT NOW()
)
```

#### `wallet_transactions`
```sql
wallet_transactions (
  id              UUID PRIMARY KEY,
  wallet_id       UUID REFERENCES wallets(id),
  payment_id      UUID REFERENCES payments(id),
  type            ENUM('credit_pending', 'credit_available', 'debit_withdrawal', 'debit_refund'),
  amount          DECIMAL(10, 2) NOT NULL,
  balance_after   DECIMAL(10, 2),
  description     TEXT,
  available_at    TIMESTAMPTZ,     -- 24-hour unlock timestamp
  created_at      TIMESTAMPTZ DEFAULT NOW()
)
```

#### `withdrawal_requests`
```sql
withdrawal_requests (
  id                  UUID PRIMARY KEY,
  wallet_id           UUID REFERENCES wallets(id),
  professional_id     UUID REFERENCES professional_profiles(id),
  amount              DECIMAL(10, 2) NOT NULL,
  bank_name           VARCHAR(255),
  account_number      VARCHAR(50),
  account_name        VARCHAR(255),
  status              ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
  admin_notes         TEXT,
  processed_at        TIMESTAMPTZ,
  created_at          TIMESTAMPTZ DEFAULT NOW()
)
```

---

### 4.6 Reviews & Levels

#### `reviews`
```sql
reviews (
  id              UUID PRIMARY KEY,
  booking_id      UUID UNIQUE REFERENCES bookings(id),
  user_id         UUID REFERENCES users(id),
  professional_id UUID REFERENCES professional_profiles(id),
  rating          INTEGER CHECK (rating BETWEEN 1 AND 5),
  comment         TEXT,
  is_visible      BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
)
```

#### `level_config`
```sql
level_config (
  level               INTEGER PRIMARY KEY,          -- 1 through 5
  min_sessions        INTEGER NOT NULL,
  min_avg_rating      DECIMAL(3,2) NOT NULL,
  commission_rate     DECIMAL(5,2) NOT NULL,
  label               VARCHAR(50),
  badge_icon_url      TEXT
)

-- Seed data example:
-- Level 1: 0 sessions, 0.0 rating, 20% commission
-- Level 2: 10 sessions, 3.5 rating, 17% commission
-- Level 3: 30 sessions, 4.0 rating, 15% commission
-- Level 4: 75 sessions, 4.5 rating, 12% commission
-- Level 5: 150 sessions, 4.8 rating, 10% commission
```

---

### 4.7 Notifications & Content

#### `notifications`
```sql
notifications (
  id              UUID PRIMARY KEY,
  user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
  type            VARCHAR(100),          -- 'booking_confirmed', 'session_reminder', etc.
  title           VARCHAR(255),
  body            TEXT,
  data            JSONB,                 -- flexible metadata
  is_read         BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
)
```

#### `articles`
```sql
articles (
  id              UUID PRIMARY KEY,
  author_id       UUID REFERENCES professional_profiles(id),
  title           VARCHAR(500),
  slug            VARCHAR(500) UNIQUE,
  body            TEXT,
  category        ENUM('health', 'business', 'general'),
  cover_image_url TEXT,
  is_published    BOOLEAN DEFAULT FALSE,
  published_at    TIMESTAMPTZ,
  view_count      INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW()
)
```

#### `achievements`
```sql
achievements (
  id              UUID PRIMARY KEY,
  professional_id UUID REFERENCES professional_profiles(id),
  type            VARCHAR(100),          -- 'first_session', '50_sessions', '5_star_streak'
  title           VARCHAR(255),
  description     TEXT,
  badge_url       TEXT,
  earned_at       TIMESTAMPTZ DEFAULT NOW()
)
```

#### `disputes`
```sql
disputes (
  id              UUID PRIMARY KEY,
  booking_id      UUID REFERENCES bookings(id),
  raised_by       UUID REFERENCES users(id),
  against         UUID REFERENCES users(id),
  reason          TEXT NOT NULL,
  evidence_urls   TEXT[],
  status          ENUM('open', 'under_review', 'resolved', 'closed') DEFAULT 'open',
  resolution      TEXT,
  resolved_by     UUID REFERENCES users(id),
  resolved_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ DEFAULT NOW()
)
```

#### `blocks`
```sql
user_blocks (
  id              UUID PRIMARY KEY,
  blocker_id      UUID REFERENCES users(id),
  blocked_id      UUID REFERENCES users(id),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(blocker_id, blocked_id)
)
```

---

### 4.8 Key Indexes

```sql
-- Booking lookups
CREATE INDEX idx_bookings_user ON bookings(user_id, status);
CREATE INDEX idx_bookings_professional ON bookings(professional_id, status);
CREATE INDEX idx_bookings_scheduled ON bookings(scheduled_start);

-- Professional discovery
CREATE INDEX idx_prof_category ON professional_profiles(category, approval_status, is_available);
CREATE INDEX idx_prof_rating ON professional_profiles(avg_rating DESC);
CREATE INDEX idx_prof_level ON professional_profiles(level DESC);

-- Message retrieval
CREATE INDEX idx_messages_conv_time ON messages(conversation_id, created_at DESC);

-- Notifications
CREATE INDEX idx_notif_user_unread ON notifications(user_id, is_read, created_at DESC);

-- Wallet unlock jobs
CREATE INDEX idx_wallet_tx_available ON wallet_transactions(available_at) WHERE type = 'credit_pending';
```

---

## 5. API Structure

### 5.1 API Conventions

- Base URL: `/api/v1`
- Auth: `Authorization: Bearer <JWT>`
- Responses: `{ success, data, message, meta? }`
- Errors: `{ success: false, error: { code, message, details? } }`
- Pagination: `?page=1&limit=20`

---

### 5.2 Auth Endpoints

```
POST   /api/v1/auth/register                  # Register (user or professional)
POST   /api/v1/auth/login                     # Login → returns JWT + refresh token
POST   /api/v1/auth/logout                    # Invalidate refresh token
POST   /api/v1/auth/verify-email              # Verify email with OTP/link
POST   /api/v1/auth/resend-verification       # Resend verification email
POST   /api/v1/auth/forgot-password           # Trigger password reset
POST   /api/v1/auth/reset-password            # Submit new password with token
POST   /api/v1/auth/refresh-token             # Rotate JWT using refresh token
GET    /api/v1/auth/me                        # Get current user
```

---

### 5.3 User Endpoints

```
GET    /api/v1/users/profile                  # Get own profile
PUT    /api/v1/users/profile                  # Update own profile
PUT    /api/v1/users/avatar                   # Upload avatar
GET    /api/v1/users/notifications            # Paginated notifications
PUT    /api/v1/users/notifications/:id/read   # Mark notification read
PUT    /api/v1/users/notifications/read-all   # Mark all as read
POST   /api/v1/users/block/:userId            # Block a user
DELETE /api/v1/users/block/:userId            # Unblock a user
POST   /api/v1/users/report                   # Report a user
```

---

### 5.4 Professional Endpoints

```
# Profile
GET    /api/v1/professionals                        # List/search professionals (public)
GET    /api/v1/professionals/:id                    # Public professional profile
PUT    /api/v1/professionals/profile                # Update own profile [PROF]
POST   /api/v1/professionals/credentials            # Upload credentials [PROF]

# Availability
GET    /api/v1/professionals/:id/availability       # Get available slots (public)
POST   /api/v1/professionals/availability           # Create slot [PROF]
PUT    /api/v1/professionals/availability/:id       # Update slot [PROF]
DELETE /api/v1/professionals/availability/:id       # Remove slot [PROF]

# Earnings
GET    /api/v1/professionals/earnings               # Earnings dashboard [PROF]
GET    /api/v1/professionals/earnings/history       # Transaction history [PROF]
```

**Query params for professional search:**
```
GET /api/v1/professionals?
  category=health_wellness
  &specialty=therapist
  &minPrice=5000
  &maxPrice=50000
  &minRating=4
  &level=3
  &country=Nigeria
  &page=1
  &limit=20
  &sort=rating|price|sessions
```

---

### 5.5 Booking Endpoints

```
POST   /api/v1/bookings                         # Create booking + lock slot [USER]
GET    /api/v1/bookings                         # Get own bookings (paginated)
GET    /api/v1/bookings/:id                     # Get booking detail
PUT    /api/v1/bookings/:id/confirm             # Professional confirms booking [PROF]
PUT    /api/v1/bookings/:id/cancel              # Cancel booking (either party)
GET    /api/v1/bookings/:id/cancellation-policy # Preview refund before cancelling
PUT    /api/v1/bookings/:id/reschedule          # Request reschedule
```

---

### 5.6 Session Endpoints

```
POST   /api/v1/sessions/:bookingId/start        # Start session, generate Agora token [PROF]
GET    /api/v1/sessions/:id                     # Get session details + Agora token [USER/PROF]
PUT    /api/v1/sessions/:id/end                 # End session
PUT    /api/v1/sessions/:id/extend              # Request extension
POST   /api/v1/sessions/:id/files               # Upload file during session
GET    /api/v1/sessions/:id/files               # List shared files
```

---

### 5.7 Chat Endpoints

```
GET    /api/v1/conversations                    # List all conversations
GET    /api/v1/conversations/:id                # Get conversation detail
POST   /api/v1/conversations                    # Start pre-booking conversation
GET    /api/v1/conversations/:id/messages       # Paginated messages
POST   /api/v1/conversations/:id/messages       # Send message (REST fallback)
POST   /api/v1/conversations/:id/files          # Upload file in chat
```

---

### 5.8 Payment Endpoints

```
POST   /api/v1/payments/initialize              # Initialize Paystack transaction → returns payment URL
POST   /api/v1/payments/verify/:reference       # Verify payment after redirect
POST   /api/v1/payments/webhook                 # Paystack webhook (internal, verified by signature)
GET    /api/v1/payments/:id                     # Payment detail
POST   /api/v1/payments/:id/refund              # Admin: trigger refund [ADMIN]
```

---

### 5.9 Wallet Endpoints

```
GET    /api/v1/wallet                           # Get wallet balances [PROF]
GET    /api/v1/wallet/transactions              # Transaction history [PROF]
POST   /api/v1/wallet/withdraw                  # Request withdrawal [PROF]
GET    /api/v1/wallet/withdrawals               # Withdrawal history [PROF]
PUT    /api/v1/wallet/withdrawals/:id           # Admin: process withdrawal [ADMIN]
```

---

### 5.10 Review Endpoints

```
POST   /api/v1/reviews                          # Submit review (post-session) [USER]
GET    /api/v1/reviews/professional/:id         # Get reviews for a professional
PUT    /api/v1/reviews/:id                      # Admin: hide/show review [ADMIN]
```

---

### 5.11 Dispute Endpoints

```
POST   /api/v1/disputes                         # Raise dispute [USER]
GET    /api/v1/disputes/:id                     # Get dispute detail
GET    /api/v1/disputes                         # List disputes [ADMIN]
PUT    /api/v1/disputes/:id/resolve             # Resolve dispute [ADMIN]
```

---

### 5.12 Admin Endpoints

```
# User management
GET    /api/v1/admin/users                      # List all users
GET    /api/v1/admin/users/:id                  # User detail + private data
PUT    /api/v1/admin/users/:id/block            # Block/unblock user

# Professional approvals
GET    /api/v1/admin/professionals/pending      # Pending applications
PUT    /api/v1/admin/professionals/:id/approve  # Approve professional
PUT    /api/v1/admin/professionals/:id/reject   # Reject with reason

# Platform monitoring
GET    /api/v1/admin/sessions                   # All sessions
GET    /api/v1/admin/payments                   # All payments + revenue
GET    /api/v1/admin/analytics                  # Platform analytics/stats
GET    /api/v1/admin/disputes                   # All disputes

# Content
GET    /api/v1/admin/articles                   # Manage content hub
PUT    /api/v1/admin/articles/:id/publish       # Publish article
```

---

### 5.13 Content Hub Endpoints

```
GET    /api/v1/content/articles                 # List published articles
GET    /api/v1/content/articles/:slug           # Get article by slug
POST   /api/v1/content/articles                 # Create article [PROF]
PUT    /api/v1/content/articles/:id             # Update article [PROF]
DELETE /api/v1/content/articles/:id             # Delete article [PROF]
```

---

## 6. Module Breakdown for Development

Breaking Servio into 8 sequential development modules:

---

### Module 1 — Foundation & Auth
**Scope:** Project scaffolding, database setup, authentication system

- Initialize Next.js frontend + Express backend repos
- Configure PostgreSQL with Prisma, run base migrations
- Configure Redis
- Implement JWT auth (access + refresh token rotation)
- Email + password registration for users and professionals
- Email verification (OTP via SendGrid)
- Role-based middleware (user, professional, admin)
- Environment config validation (zod)

**Deliverable:** Auth flows fully functional, protected routes, email verification working.

---

### Module 2 — Profiles & Onboarding
**Scope:** User/professional profile management, admin approval flow

- User profile CRUD (name, avatar, country)
- Professional profile setup (bio, specialty, pricing, category)
- Credential upload (S3 integration)
- Admin approval panel (approve/reject with notes)
- Public professional profile pages (SSR for SEO)
- Avatar upload (Cloudinary or S3)
- Profile completeness indicator

**Deliverable:** Professionals can register, submit credentials, get approved. Users can set up profiles.

---

### Module 3 — Discovery & Search
**Scope:** Search, filtering, and professional listings

- Professional listing page with filters (category, specialty, price, rating, level, country)
- Full-text search (PostgreSQL `tsvector` or Elasticsearch if scale demands)
- Sorting (rating, price, sessions)
- Pagination
- Individual professional public profile (reviews, availability preview)
- Category browsing UI

**Deliverable:** Users can discover and browse professionals with filters.

---

### Module 4 — Booking System
**Scope:** Availability management and booking flow

- Professional availability calendar UI
- Slot creation (one-off and recurring via RRULE)
- Slot lock on booking initiation (10-minute TTL via Redis)
- Booking creation flow
- Booking confirmation by professional
- Cancellation with refund policy preview
- No-show handling (manual flag by either party)
- Booking notifications (email + in-app)
- iCal/Google Calendar export link

**Deliverable:** Full booking lifecycle — slot selection → lock → payment → confirmation → cancellation.

---

### Module 5 — Payments & Wallet
**Scope:** Paystack integration, commission logic, wallet system

- Paystack payment initialization + redirect
- Webhook handler (with signature verification)
- Payment verification on callback
- Commission calculation based on professional level
- Pending → available wallet unlock (24-hour Bull job)
- Withdrawal request flow
- Admin withdrawal processing panel
- Refund processing (full/partial based on cancellation policy)
- Earnings dashboard for professionals
- Platform revenue tracking for admin

**Deliverable:** Full payment → commission → wallet → withdrawal lifecycle operational.

---

### Module 6 — Real-Time Chat
**Scope:** Socket.io chat system

- Socket.io server setup with JWT authentication middleware
- Room-based messaging (conversation rooms)
- Pre-booking chat initiation
- Message persistence (PostgreSQL + Redis pub/sub)
- Unread message badge counts
- File/image sharing in chat
- Typing indicators
- Online presence indicators
- Message read receipts
- Post-session follow-up chat

**Deliverable:** Real-time chat working for users and professionals across all conversation contexts.

---

### Module 7 — Sessions (Video/Audio/Text)
**Scope:** Live session delivery via Agora RTC

- Agora token generation (server-side, time-limited)
- Session room UI (video/audio controls — mute, camera, screen share)
- Audio-only mode
- Text-only session mode (uses chat within session context)
- Session timer with auto-end prompt
- Extension request flow (billing for extended time)
- File sharing during sessions
- Session recording (Agora cloud recording)
- Session status management (waiting → active → ended)
- Wallet unlock trigger on session completion

**Deliverable:** Full virtual session delivery — video, audio, text modes operational.

---

### Module 8 — Reviews, Gamification & Content
**Scope:** Rating system, level logic, achievements, content hub

- Post-session review prompt (user-side)
- Star rating (1–5) + text review
- avg_rating recalculation trigger on review submit
- Level recalculation job (Bull cron) based on sessions + rating
- Commission rate auto-update on level change
- Achievement badge system (trigger events: first session, milestones)
- Progress tracking dashboard for professionals
- Content hub article creation (professional authors)
- Article publishing flow (admin approval or direct publish)
- Categories and article discovery UI

**Deliverable:** Reviews, levels, gamification, and content hub all live.

---

## 7. Real-Time & Communication Layer

### 7.1 Socket.io Event Map

```
Client → Server:
  chat:join          { conversationId }
  chat:message       { conversationId, content, type }
  chat:typing        { conversationId, isTyping }
  session:join       { sessionId }
  session:end        { sessionId }
  session:extend     { sessionId, additionalMins }
  notification:read  { notificationId }

Server → Client:
  chat:message       { message object }
  chat:typing        { userId, isTyping }
  chat:read          { messageId, readAt }
  session:started    { sessionId, agoraToken, channel }
  session:ended      { sessionId, duration }
  session:extend_req { sessionId, requestedBy }
  notification:new   { notification object }
  user:online        { userId }
  user:offline       { userId }
```

### 7.2 Agora RTC Integration

```
Token generation flow:
  1. User/Professional joins session page
  2. Client requests token: GET /api/v1/sessions/:id
  3. Server validates booking ownership + session status
  4. Server generates Agora token (expires in 1hr, renewable)
  5. Client initializes Agora RTC engine with token + channel
  6. Server updates session status → 'active' on both sides joining

Channel naming: session_{session_id}
Token expiry: 3600 seconds (auto-renewed via API if session extends)
```

---

## 8. Payment & Wallet Architecture

### 8.1 Payment Flow

```
1. User selects slot + session type → booking created (status: pending_payment)
2. Slot lock written to Redis (TTL: 10 min)
3. POST /api/v1/payments/initialize → call Paystack initialize API
4. Return payment_url to client → redirect user to Paystack checkout
5. User completes payment on Paystack
6. Paystack fires webhook to /api/v1/payments/webhook
   - Verify webhook signature (x-paystack-signature header)
   - Update payment status → 'success'
   - Update booking status → 'confirmed'
   - Credit professional wallet (pending_balance)
   - Release slot lock
   - Send confirmation emails
7. Client polls or listens via socket for booking confirmation
```

### 8.2 Commission Calculation

```typescript
function calculateCommission(amount: number, level: number): {
  commissionAmount: number;
  professionalAmount: number;
} {
  const rates = { 1: 20, 2: 17, 3: 15, 4: 12, 5: 10 };
  const rate = rates[level] / 100;
  const commissionAmount = amount * rate;
  return {
    commissionAmount,
    professionalAmount: amount - commissionAmount
  };
}
```

### 8.3 Wallet Unlock Flow (24-hour delay)

```
On session completion:
  1. Mark wallet_transaction type = 'credit_pending', set available_at = NOW() + 24hr
  2. Schedule Bull job: walletUnlockJob at available_at timestamp
  3. Job runs → move amount from pending_balance → available_balance
  4. Notify professional: "Your funds are now available for withdrawal"

On withdrawal request:
  1. Validate available_balance >= minimum threshold (e.g., NGN 1000)
  2. Create withdrawal_request (status: pending)
  3. Admin processes manually or via automated bank transfer API
  4. Deduct from available_balance → total_withdrawn
```

---

## 9. Security Architecture

### 9.1 Authentication & Authorization

- JWT access tokens (15-min expiry) + refresh tokens (7-day, stored in Redis)
- Refresh token rotation on every use (one-time use)
- Role-based access control (RBAC) middleware on every protected route
- HTTP-only cookies for refresh tokens (XSS protection)
- CORS whitelisted to frontend domain only

### 9.2 Input Validation

- All request bodies validated with `zod` schemas before hitting controllers
- SQL injection prevention via Prisma parameterized queries (no raw SQL unless reviewed)
- File uploads: type and size validated server-side before S3 upload

### 9.3 API Protection

- Rate limiting via `express-rate-limit` + Redis store:
  - Auth endpoints: 10 req/15min per IP
  - General API: 200 req/min per user
- Paystack webhook: IP whitelist + HMAC signature verification
- Helmet.js for HTTP security headers
- Request logging (redact sensitive fields)

### 9.4 Data Privacy

- Passwords hashed with bcrypt (cost factor 12)
- PII (date of birth, phone) encrypted at rest using AES-256 if stored
- Admin-only access to private professional data (earnings, contact info)
- Soft deletes for audit trail (never hard delete financial records)

### 9.5 Anti-Abuse

- Email verification required before booking or chatting
- Admin approval gates professionals from accepting bookings
- Report + block system with admin review queue
- Spam detection on chat (rate limit + content filtering)

---

## 10. Scalability & Best Practices

### 10.1 Caching Strategy

```
Redis cache layers:
  - Professional listing results: TTL 5 min, invalidated on profile update
  - Individual professional profiles: TTL 10 min
  - Session Agora tokens: TTL = token expiry
  - User session data: stored in Redis (not DB)
  - Slot availability: TTL 30s (fast refresh for booking concurrency)
```

### 10.2 Database Optimization

- Use connection pooling (PgBouncer) — never open raw connections from app servers
- Separate read replicas for heavy read queries (listings, analytics)
- Indexes on all foreign keys and frequently filtered columns (defined in schema section)
- Use `EXPLAIN ANALYZE` during development to catch missing indexes early
- Paginate all list queries — never return unbounded result sets
- Archive completed bookings/sessions older than 12 months to a separate partition

### 10.3 Background Jobs (Bull)

```
Queues:
  email-queue         # All transactional emails (retries: 3, backoff: exponential)
  notification-queue  # In-app notification fanout
  wallet-unlock-queue # Scheduled 24hr wallet release jobs
  level-recalc-queue  # Recalculate professional level after review/session
  session-reminder    # 24hr and 1hr booking reminders
  slot-lock-cleanup   # Expired slot lock cleanup every 5 min
```

### 10.4 API Versioning

- Version all routes under `/api/v1/`
- When breaking changes are needed, introduce `/api/v2/` in parallel
- Never remove v1 endpoints until all clients are migrated

### 10.5 Error Handling

- Centralized Express error handler with structured error codes
- All async route handlers wrapped in `asyncHandler` utility (no unhandled rejections)
- Never expose stack traces to client in production
- All errors logged to Sentry with context (user ID, route, payload shape)

### 10.6 Testing Strategy

```
Unit tests (Jest):        Service layer, utility functions, commission/policy calculators
Integration tests (Jest): API route → DB round trips (using test DB)
E2E tests (Playwright):   Critical flows — registration, booking, payment, session join
Load tests (k6):          Booking concurrency, slot locking correctness under load
```

---

## 11. Infrastructure & Deployment

### 11.1 Environments

```
Development:   Local Docker Compose (Postgres + Redis + app)
Staging:       Mirrors production, seeded with test data, Paystack test mode
Production:    Cloud-hosted, autoscaling, Paystack live mode
```

### 11.2 Docker Compose (Development)

```yaml
services:
  api:       Node.js Express app
  web:       Next.js frontend
  postgres:  PostgreSQL 15
  redis:     Redis 7
  worker:    Bull queue worker (same codebase, different entrypoint)
```

### 11.3 Production Infrastructure

```
Frontend:     Vercel (Next.js — CDN, edge functions, ISR for professional profiles)
Backend API:  AWS ECS (Fargate) or Railway — horizontally scalable
WebSocket:    Dedicated Socket.io server (sticky sessions via load balancer or Redis adapter)
Database:     AWS RDS PostgreSQL (Multi-AZ for HA) + read replica
Redis:        AWS ElastiCache or Upstash
File Storage: AWS S3 + CloudFront CDN
Email:        SendGrid
Video:        Agora (globally distributed)
```

### 11.4 CI/CD Pipeline (GitHub Actions)

```
On PR:
  1. Lint + TypeScript type check
  2. Unit + integration tests
  3. Build check (Next.js + Express)

On merge to main:
  1. All PR checks
  2. Deploy to staging
  3. Run E2E smoke tests on staging
  4. Manual approval gate
  5. Deploy to production (rolling update)
```

---

## 12. Development Roadmap

| Phase | Modules | Estimated Duration |
|-------|---------|--------------------|
| Phase 1 — MVP Core | Module 1 (Auth) + Module 2 (Profiles) + Module 3 (Discovery) | Weeks 1–4 |
| Phase 2 — Transactions | Module 4 (Booking) + Module 5 (Payments) | Weeks 5–8 |
| Phase 3 — Delivery | Module 6 (Chat) + Module 7 (Sessions) | Weeks 9–13 |
| Phase 4 — Growth | Module 8 (Reviews + Gamification + Content) | Weeks 14–16 |
| Phase 5 — Hardening | Security audit, load testing, monitoring, admin tools | Weeks 17–18 |

**MVP Launch Requirements (Phases 1–3):**
- Users can register, find professionals, book, pay, and attend sessions
- Professionals can manage availability, deliver sessions, and receive earnings
- Admin can approve professionals and monitor the platform

**Post-Launch Iterations:**
- Mobile app (React Native — code reuse from Next.js with Expo)
- Subscription packages for power users
- Group sessions support
- Affiliate/referral program
- Analytics dashboard improvements
- Multi-currency support

---

*Architecture designed for progressive enhancement — start monolithic, extract microservices (chat, notifications, payments) as traffic demands.*