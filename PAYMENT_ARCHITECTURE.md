# Payment System Architecture

## Payment Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    CUSTOMER CHECKOUT FLOW                        │
└─────────────────────────────────────────────────────────────────┘

1. SHOPPING PHASE
   ┌──────────────────────┐
   │  Browse Products     │
   │  Add to Cart         │
   │  View Cart Summary   │
   └──────────┬───────────┘
              │
2. DELIVERY PHASE
   ┌──────────────────────┐
   │ Enter Address        │
   │ Select Shipping      │
   │ Review Total         │
   └──────────┬───────────┘
              │
3. PAYMENT PHASE (NEW!)
   ┌──────────────────────┐
   │ Select Payment Method│  ←─── 6 OPTIONS
   │ Enter Payment Details│
   │ Validate Information │
   └──────────┬───────────┘
              │
4. ORDER CREATION
   ┌──────────────────────┐
   │ Process Payment      │
   │ Create Order         │
   │ Generate Transaction │
   │ Store Payment Record │
   └──────────┬───────────┘
              │
5. CONFIRMATION
   ┌──────────────────────┐
   │ Show Confirmation    │
   │ Display Order Number │
   │ List Payment Details │
   │ Redirect to Orders   │
   └──────────────────────┘
```

## Payment Method Selection

```
SELECT PAYMENT METHOD
├─ 💳 Credit Card
│  ├─ Card Number (1111...1111)
│  ├─ Expiry (MM/YY)
│  ├─ CVV (secure)
│  └─ Cardholder Name
│
├─ 🏦 Debit Card
│  ├─ Card Number
│  ├─ Expiry
│  ├─ CVV
│  └─ Cardholder Name
│
├─ 🏧 Bank Transfer
│  ├─ Bank: City Bank
│  ├─ Account: 1234567890
│  ├─ Routing: 987654321
│  └─ Reference: (auto-generated)
│
├─ 📱 Mobile Wallet
│  ├─ Apple Pay
│  ├─ Google Pay
│  └─ Samsung Pay
│
├─ 🔵 PayPal
│  └─ (Redirected to PayPal)
│
└─ 💵 Cash on Delivery
   └─ (No payment details needed)
```

## Database Schema Relationships

```
CUSTOMERS
    │
    ├── USERS (user_id)
    │
    ├── ORDERS (order_id)
    │   │
    │   ├── ORDER_ITEMS (order_item_id)
    │   │   └── PRODUCTS (product_id)
    │   │
    │   ├── REVIEWS (review_id)
    │   │
    │   └── PAYMENTS (payment_id) ← NEW!
    │       ├─ order_id
    │       ├─ payment_method
    │       ├─ amount
    │       ├─ transaction_id
    │       ├─ payment_status
    │       └─ created_at
    │
    └── USER PROFILE
```

## API Endpoint Architecture

```
/api/payments
├── POST /process
│   ├─ Input: order_id, payment_method, payment_details, amount
│   └─ Output: payment_id, transaction_id, status
│
├── GET /details/:payment_id
│   ├─ Input: payment_id (URL param)
│   └─ Output: Complete payment information
│
├── GET /user-payments
│   ├─ Input: page, limit (query params)
│   └─ Output: Paginated payment list
│
├── POST /refund/:payment_id (ADMIN)
│   ├─ Input: payment_id, reason
│   └─ Output: Refund confirmation
│
└── GET /admin/statistics (ADMIN)
    ├─ Input: None
    └─ Output: Payment statistics by method
```

## Frontend Component Architecture

```
CHECKOUT FLOW
│
├─ cart.html
│  ├─ Delivery Information Form
│  ├─ Shipping Method Selection
│  └─ Payment Method Selection ← NEW!
│     ├─ Radio buttons
│     ├─ Dynamic detail forms
│     └─ Validation messages
│
└─ payments.html ← NEW!
   ├─ Payment History Table
   ├─ Filter Controls
   ├─ Pagination
   └─ Detail Modal
      ├─ Transaction info
      ├─ Refund button
      └─ Bank transfer details
```

## Security Layers

```
FRONTEND SECURITY
├─ SQL Injection Prevention
│  └─ Parameterized queries (JavaScript)
│
├─ XSS Prevention
│  └─ Input sanitization
│     └─ HTML entity encoding
│
├─ Authentication
│  └─ JWT token validation
│
└─ Data Protection
   └─ CVV masking
   └─ Last 4 digits storage
   └─ HTTPS enforcement

BACKEND SECURITY
├─ JWT Verification
│  └─ Token validation on all endpoints
│
├─ Role-Based Access Control
│  └─ Admin-only endpoints
│
├─ SQL Injection Prevention
│  └─ Parameterized queries (mysql2)
│
├─ Data Validation
│  └─ Server-side validation of all inputs
│
├─ Fraud Detection
│  ├─ Amount limits ($10,000)
│  ├─ Velocity checks
│  └─ Pattern analysis
│
└─ Audit Logging
   └─ Transaction logging
   └─ No sensitive data in logs

DATABASE SECURITY
├─ Foreign Key Constraints
│  └─ Referential integrity
│
├─ Encryption
│  └─ Sensitive data fields
│
└─ Access Control
   └─ Database user permissions
```

## Payment Status Lifecycle

```
PAYMENT LIFECYCLE

Credit/Debit Card:
  Order Placed → [Payment Processing] → Completed
     ↓                                        ↓
  Payment Record Created          Ready for Fulfillment
                                   (Can Request Refund)

Bank Transfer:
  Order Placed → [Awaiting Transfer] → Verify Transfer → Completed
     ↓                                                      ↓
  Payment Record Created                           Ready for Fulfillment

Mobile Wallet:
  Order Placed → [Wallet Processing] → Completed
     ↓                                     ↓
  Payment Record Created      Ready for Fulfillment

PayPal:
  Order Placed → [PayPal Auth] → Completed
     ↓                              ↓
  Redirected to PayPal    Ready for Fulfillment

Cash on Delivery:
  Order Placed → [Verified] → Awaiting Delivery → Paid on Delivery
     ↓                                               ↓
  Payment Status: Pending (COD)        Payment Status: Completed

Refund:
  Completed Payment → [Refund Request] → Processing → Refunded
                              ↓
                        Payment Record Updated
```

## Data Flow

```
FRONTEND (Client)
     │
     │ 1. User selects payment method
     │    and enters details
     │
     ├─ VALIDATION
     │  └─ Check required fields
     │  └─ Validate card format
     │  └─ Verify amounts
     │
     │ 2. Submit to backend
     │
     ▼
BACKEND API
     │
     ├─ JWT Token Verification
     │  └─ Validate user authentication
     │
     ├─ VALIDATION
     │  └─ Server-side re-validation
     │  └─ Amount verification
     │  └─ Order verification
     │
     ├─ PROCESSING
     │  ├─ Route to payment processor
     │  │  ├─ Card: Validate & simulate processing
     │  │  ├─ Bank: Generate reference
     │  │  ├─ Wallet: Verify provider
     │  │  ├─ PayPal: Create link
     │  │  └─ COD: Confirm order
     │  │
     │  └─ Generate Transaction ID
     │
     ├─ DATABASE
     │  └─ Insert payment record
     │  └─ Update order status
     │  └─ Insert transaction log
     │
     │ 3. Return confirmation
     │
     ▼
FRONTEND (Display)
     │
     ├─ Show confirmation message
     ├─ Display order number
     ├─ Show transaction ID
     └─ Redirect to orders page

USER
     │
     └─ Can view payment history
        └─ Filter by status/method
        └─ View details
        └─ Request refund
```

## File Structure

```
PAYMENT SYSTEM FILES
│
├─ BACKEND
│  ├─ controllers/paymentController.js
│  │  └─ 6 main functions
│  │     ├─ processPayment()
│  │     ├─ getPaymentDetails()
│  │     ├─ getUserPayments()
│  │     ├─ refundPayment()
│  │     ├─ validatePaymentMethod()
│  │     └─ getPaymentStatistics()
│  │
│  ├─ routes/paymentRoutes.js
│  │  └─ 5 endpoints
│  │     ├─ POST /process
│  │     ├─ GET /details/:id
│  │     ├─ GET /user-payments
│  │     ├─ POST /refund/:id (admin)
│  │     └─ GET /admin/statistics (admin)
│  │
│  └─ server.js
│     └─ Route registration
│
├─ FRONTEND
│  ├─ HTML
│  │  ├─ cart.html (modified)
│  │  │  └─ Payment method section
│  │  │
│  │  └─ payments.html (new)
│  │     └─ Payment history page
│  │
│  ├─ JavaScript
│  │  ├─ js/cart.js (modified)
│  │  │  └─ Payment handling functions
│  │  │
│  │  ├─ js/payments.js (new)
│  │  │  └─ Payment history logic
│  │  │
│  │  └─ js/api.js (modified)
│  │     └─ Payment API wrappers
│  │
│  └─ CSS
│     ├─ css/styles.css (modified)
│     │  └─ Payment styling
│     │
│     └─ css/responsive.css (modified)
│        └─ Mobile payments styling
│
└─ DOCUMENTATION
   ├─ PAYMENT_GUIDE.md
   │  └─ Complete reference
   │
   ├─ PAYMENT_METHODS_SUMMARY.md
   │  └─ Implementation summary
   │
   └─ PAYMENT_ARCHITECTURE.md (this file)
      └─ Technical architecture
```

## Version History

- **v1.0.0** (Feb 10, 2026) - Initial payment system implementation
  - 6 payment methods
  - Payment history tracking
  - Refund processing
  - Admin analytics

---

**Last Updated:** February 10, 2026
**Architecture Version:** 1.0
