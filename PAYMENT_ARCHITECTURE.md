# Servio Payment System Architecture

## Overview
Complete payment, wallet, withdrawal, and transaction system for a professional services marketplace with Paystack integration.

---

## System Components

### 1. Core Entities
```
User ─────────┐
              ├──> Booking ─────────┐
Professional ─┤                     ├──> Payment ──> Paystack
              └──> Professional Profile
                   └──> Wallet
                   └──> BankAccount
                   └──> Withdrawal
```

### 2. Payment Flow
```
1. User Selects Professional & Books
2. Booking Created (PENDING_PAYMENT status)
3. Payment Initialized via Paystack
4. User Pays
5. Webhook Verification
6. Payment Confirmed
7. Booking Updated (CONFIRMED status)
8. Wallet Updated (professional pending_balance +amount)
9. After Session: Funds released to available_balance
10. Professional can withdraw available_balance
```

### 3. Wallet States
```
Session Amount (e.g., 50,000 NGN)
  ↓
Platform Commission (25% = 12,500 for Level 1)
  ↓
Professional Earning (50,000 - 12,500 = 37,500)
  ├─ Added to PENDING_BALANCE
  ├─ After Session Complete + 24h Hold
  └─ Moves to AVAILABLE_BALANCE
      └─ Can be withdrawn
```

---

## Database Schema Structure

### Tables
1. **Payment** - Payment records
2. **PaymentEvent** - Payment status changes (webhook logs)
3. **Wallet** - Professional wallets
4. **WalletTransaction** - All wallet movements
5. **Withdrawal** - Withdrawal requests
6. **BankAccount** - Professional payout accounts
7. **Refund** - Refund records
8. **Dispute** - Booking disputes

### Key Relationships
```
Booking ─┬─> Payment ─> PaymentEvent
         ├─> Refund
         └─> Dispute

Professional ─┬─> Wallet ─> WalletTransaction
              ├─> BankAccount
              └─> Withdrawal
```

---

## Backend Folder Structure

```
backend/
├── src/
│   ├── modules/
│   │   ├── payments/
│   │   │   ├── payments.controller.js
│   │   │   ├── payments.service.js
│   │   │   ├── payments.routes.js
│   │   │   ├── payments.validators.js
│   │   │   └── paystack.service.js
│   │   │
│   │   ├── wallets/
│   │   │   ├── wallets.controller.js
│   │   │   ├── wallets.service.js
│   │   │   ├── wallets.routes.js
│   │   │   └── wallet.calculations.js
│   │   │
│   │   ├── withdrawals/
│   │   │   ├── withdrawals.controller.js
│   │   │   ├── withdrawals.service.js
│   │   │   ├── withdrawals.routes.js
│   │   │   └── withdrawals.validators.js
│   │   │
│   │   ├── bookings/
│   │   │   ├── bookings.controller.js
│   │   │   ├── bookings.service.js
│   │   │   ├── bookings.routes.js
│   │   │   └── bookings.validators.js
│   │   │
│   │   ├── disputes/
│   │   │   ├── disputes.controller.js
│   │   │   ├── disputes.service.js
│   │   │   └── disputes.routes.js
│   │   │
│   │   ├── admin/
│   │   │   ├── finance.controller.js
│   │   │   ├── finance.routes.js
│   │   │   └── finance.service.js
│   │   │
│   │   └── notifications/
│   │       ├── notifications.service.js
│   │       ├── notification.templates.js
│   │       └── notifications.routes.js
│   │
│   ├── utils/
│   │   ├── commission.calculator.js
│   │   ├── paystack.helpers.js
│   │   └── notification.queue.js
│   │
│   └── webhooks/
│       └── paystack.webhook.js
```

---

## Frontend Folder Structure

```
frontend/src/
├── app/
│   ├── (user)/
│   │   ├── bookings/
│   │   │   ├── [id]/
│   │   │   │   └── payment/
│   │   │   │       ├── page.jsx      # Payment UI
│   │   │   │       └── success/      # Success page
│   │   │   └── [id]/cancel/         # Cancellation
│   │   │
│   │   ├── transactions/
│   │   │   └── page.jsx              # User transaction history
│   │   │
│   │   └── disputes/
│   │       ├── page.jsx              # Dispute list
│   │       └── [id]/page.jsx         # Dispute details
│   │
│   ├── (professional)/
│   │   ├── wallet/
│   │   │   ├── page.jsx              # Wallet dashboard
│   │   │   ├── withdrawals/page.jsx  # Withdrawal requests
│   │   │   ├── request/page.jsx      # New withdrawal
│   │   │   └── bank-details/page.jsx # Bank account setup
│   │   │
│   │   └── earnings/
│   │       ├── page.jsx              # Earnings summary
│   │       └── history/page.jsx      # Detailed history
│   │
│   └── (admin)/
│       ├── finance/
│       │   ├── page.jsx              # Finance dashboard
│       │   ├── payments/page.jsx     # All payments
│       │   ├── withdrawals/page.jsx  # All withdrawals
│       │   ├── disputes/page.jsx     # Dispute management
│       │   └── [id]/page.jsx         # Finance details
│
├── components/
│   ├── payment/
│   │   ├── PaymentButton.jsx
│   │   ├── PaymentForm.jsx
│   │   ├── PaystackPayment.jsx
│   │   ├── PaymentStatus.jsx
│   │   └── PaymentModal.jsx
│   │
│   ├── wallet/
│   │   ├── WalletSummary.jsx
│   │   ├── BalanceCard.jsx
│   │   ├── TransactionList.jsx
│   │   ├── WithdrawalForm.jsx
│   │   └── BankDetailsForm.jsx
│   │
│   ├── shared/
│   │   ├── NotificationCenter.jsx
│   │   ├── TransactionTable.jsx
│   │   └── StatusBadge.jsx
│   │
│   └── admin/
│       ├── FinanceDashboard.jsx
│       ├── PaymentChart.jsx
│       └── DataTable.jsx
│
├── lib/
│   ├── payment-api.js           # Payment endpoints
│   ├── wallet-api.js            # Wallet endpoints
│   ├── withdrawal-api.js        # Withdrawal endpoints
│   ├── commission.utils.js      # Commission calculations
│   └── currency.utils.js        # Currency & formatting
│
└── store/
    ├── paymentStore.js          # Payment state
    ├── walletStore.js           # Wallet state
    └── notificationStore.js     # Notifications
```

---

## API Endpoints

### Payment Endpoints
```
POST   /api/v1/payments/initialize          Initialize payment
POST   /api/v1/payments/verify              Verify payment
POST   /api/v1/payments/webhook             Paystack webhook (public)
GET    /api/v1/payments/history             User payment history
GET    /api/v1/payments/:id                 Payment details
```

### Wallet Endpoints
```
GET    /api/v1/wallets/me                   Professional wallet
GET    /api/v1/wallets/transactions         Wallet transactions
GET    /api/v1/wallets/earnings-summary     Earnings summary
POST   /api/v1/wallets/calculate-earnings   Estimate earnings
```

### Withdrawal Endpoints
```
POST   /api/v1/withdrawals/request          Request withdrawal
GET    /api/v1/withdrawals/history          Withdrawal history
GET    /api/v1/withdrawals/:id              Withdrawal details
POST   /api/v1/bank-accounts                Add bank account
PUT    /api/v1/bank-accounts/:id            Update bank account
GET    /api/v1/bank-accounts                List bank accounts
DELETE /api/v1/bank-accounts/:id            Delete bank account
```

### Booking & Booking Payment Endpoints
```
POST   /api/v1/bookings                     Create booking
GET    /api/v1/bookings/:id                 Booking details
POST   /api/v1/bookings/:id/cancel          Cancel booking
POST   /api/v1/bookings/:id/complete        Mark session complete
```

### Dispute Endpoints
```
POST   /api/v1/disputes                     File dispute
GET    /api/v1/disputes/:id                 Dispute details
PUT    /api/v1/disputes/:id                 Update dispute
```

### Admin Finance Endpoints
```
GET    /api/v1/admin/finance/overview       Finance summary
GET    /api/v1/admin/finance/payments       All payments
GET    /api/v1/admin/finance/withdrawals    All withdrawals
GET    /api/v1/admin/finance/disputes       All disputes
GET    /api/v1/admin/finance/commissions    Commission report
POST   /api/v1/admin/refunds/process        Process refund
```

---

## Commission Levels

```
Level 1: 25% commission
Level 2: 22% commission
Level 3: 20% commission
Level 4: 17% commission
Level 5: 15% commission

Example:
Session Amount: 50,000 NGN
Professional Level: 1
Commission: 50,000 × 0.25 = 12,500 NGN
Professional Earning: 50,000 - 12,500 = 37,500 NGN
```

---

## Statuses & Enums

### Payment Status
- `PENDING` - Awaiting payment
- `INITIALIZING` - Payment being initialized
- `PROCESSING` - Paystack processing
- `SUCCESS` - Payment successful
- `FAILED` - Payment failed
- `ABANDONED` - User abandoned
- `REFUNDED` - Refunded

### Booking Status
- `PENDING_PAYMENT` - Waiting for payment
- `CONFIRMED` - Payment received, confirmed
- `CANCELLED` - Cancelled by user/professional
- `COMPLETED` - Session completed
- `NO_SHOW_USER` - User didn't show up
- `NO_SHOW_PROFESSIONAL` - Professional didn't show up

### Wallet Transaction Type
- `DEPOSIT` - Money added (from payment)
- `PENDING_RELEASE` - Moved to pending balance
- `AVAILABLE_RELEASE` - Moved to available balance
- `WITHDRAWAL` - Money withdrawn
- `REFUND` - Refund processed
- `DISPUTE_HOLD` - Dispute hold
- `DISPUTE_RELEASE` - Dispute resolved

### Withdrawal Status
- `PENDING` - Awaiting processing
- `PROCESSING` - Being processed
- `SUCCESS` - Successfully transferred
- `FAILED` - Transfer failed
- `CANCELLED` - Cancelled

### Dispute Status
- `PENDING` - Awaiting admin review
- `INVESTIGATING` - Admin investigating
- `RESOLVED_FOR_USER` - User refunded
- `RESOLVED_FOR_PROFESSIONAL` - Professional kept funds
- `PARTIAL_REFUND` - Partial refund issued

---

## Environment Variables

```env
# Paystack
PAYSTACK_SECRET_KEY=sk_test_...
PAYSTACK_PUBLIC_KEY=pk_test_...
PAYSTACK_WEBHOOK_SECRET=...

# Payment Config
PLATFORM_COMMISSION_LEVELS={"1": 0.25, "2": 0.22, "3": 0.20, "4": 0.17, "5": 0.15}
MINIMUM_WITHDRAWAL_AMOUNT=5000
FUNDS_HOLD_HOURS=24
WEBHOOK_URL=https://yourdomain.com/api/v1/payments/webhook

# Email Service
PAYMENT_EMAIL_FROM=payments@servio.com
```

---

## Implementation Order

1. ✓ Database Schema (Prisma models)
2. ✓ Payment Service (Paystack integration)
3. ✓ Wallet Service (balance management)
4. ✓ Commission Calculator
5. ✓ Withdrawal Service
6. ✓ Payment Controller & Routes
7. ✓ Webhook Handler
8. ✓ Booking Payment Integration
9. ✓ Dispute & Refund System
10. ✓ Admin Finance Tools
11. ✓ Notifications Service
12. ✓ Frontend Payment Components
13. ✓ Frontend Wallet Dashboard
14. ✓ Admin Finance Dashboard
15. ✓ Testing & Documentation
