# Electronic Ordering System

A complete full-stack electronic ordering system built with Node.js (backend), MySQL (database), and Vanilla JavaScript (frontend).

## Features

- **User Management**
  - User registration with email validation
  - Secure login with JWT authentication
  - Role-based access (Admin, Customer, Seller)
  - User profile management

- **Product Management**
  - Browse products with pagination
  - Advanced search and filtering by category, price, and keywords
  - Detailed product pages with star ratings
  - Admin product CRUD operations

- **Shopping Cart**
  - Add/remove products from cart
  - Update quantities
  - Local storage-based cart persistence

- **Order Management**
  - Place orders with delivery details
  - Track order status
  - View order history
  - Multiple shipping methods

- **Reviews & Ratings**
  - Post product reviews with ratings
  - View average ratings
  - Edit/delete own reviews

- **Security**
  - Password hashing with bcrypt
  - JWT-based authentication
  - Input sanitization and validation
  - SQL injection prevention
  - CORS protection

## Database Schema

The system uses **7 normalized tables (3NF)**:

1. **users** - User accounts and profiles
2. **categories** - Product categories
3. **products** - Product inventory
4. **orders** - Customer orders
5. **order_items** - Line items in orders
6. **reviews** - Product reviews and ratings
7. **payments** - Payment transactions

## Project Structure

```
electronic-ordering-system/
├── backend/
│   ├── config/
│   │   ├── config.js
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── orderController.js
│   │   ├── reviewController.js
│   │   └── categoryController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── validation.js
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── reviewRoutes.js
│   │   └── categoryRoutes.js
│   ├── package.json
│   ├── server.js
│   └── .env
├── frontend/
│   ├── index.html
│   ├── register.html
│   ├── login.html
│   ├── products.html
│   ├── product-detail.html
│   ├── cart.html
│   ├── orders.html
│   ├── profile.html
│   ├── css/
│   │   ├── styles.css
│   │   └── responsive.css
│   └── js/
│       ├── config.js
│       ├── api.js
│       ├── auth.js
│       ├── home.js
│       ├── register.js
│       ├── login.js
│       ├── products.js
│       ├── product-detail.js
│       ├── cart.js
│       ├── orders.js
│       └── profile.js
└── database/
    └── electronic_ordering_system.sql
```

## Installation & Setup

### Prerequisites
- Node.js (v14+)
- MySQL (v5.7+)
- Modern web browser

### Backend Setup

1. **Install dependencies:**
```bash
cd backend
npm install
```

2. **Configure environment variables:**
Edit `.env` file:
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=electronic_ordering_system
JWT_SECRET=your_super_secret_key
NODE_ENV=development
```

3. **Create database:**
```bash
mysql -u root -p < database/electronic_ordering_system.sql
```

4. **Start the server:**
```bash
npm start
```

Server will run on `http://localhost:5000`

### Frontend Setup

1. **Start a simple HTTP server:**
```bash
# Using Python 3
python -m http.server 8000

# Or using Node.js
npx http-server -p 8000
```

2. **Open in browser:**
```
http://localhost:8000
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Products
- `GET /api/products` - Get all products (with filters)
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get category with products
- `POST /api/categories` - Create category (Admin)

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/my-orders` - Get user orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update order status (Admin)
- `GET /api/orders` - Get all orders (Admin)

### Reviews
- `POST /api/reviews` - Create review
- `GET /api/reviews/product/:id` - Get product reviews
- `GET /api/reviews/user/my-reviews` - Get user reviews
- `PUT /api/reviews/:id` - Update review
- `DELETE /api/reviews/:id` - Delete review

## Usage Examples

### Register Account
```javascript
// POST http://localhost:5000/api/auth/register
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "first_name": "John",
  "last_name": "Doe"
}
```

### Login
```javascript
// POST http://localhost:5000/api/auth/login
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
// Returns: { success: true, token: "jwt_token", user: {...} }
```

### Create Order
```javascript
// POST http://localhost:5000/api/orders
// Header: Authorization: Bearer {token}
{
  "items": [
    {"product_id": 1, "quantity": 2},
    {"product_id": 3, "quantity": 1}
  ],
  "delivery_address": "123 Main St",
  "delivery_city": "New York",
  "shipping_method": "standard"
}
```

## Security Features

1. **Authentication**
   - JWT token-based authentication
   - Password hashing with bcrypt (10 salt rounds)
   - Token expiration

2. **Authorization**
   - Role-based access control
   - Route protection

3. **Input Validation**
   - Email validation
   - Password strength requirements
   - Input sanitization
   - SQL injection prevention

4. **Database**
   - Parameterized queries
   - Foreign key constraints
   - Transaction support

5. **API Security**
   - CORS protection
   - Rate limiting ready
   - Error handling

## Forms & Validation

### Registration Form
- Username: min 3 characters
- Email: valid email format
- Password: min 6 chars, 1 uppercase, 1 lowercase, 1 number
- First/Last Name: required

### Product Filter
- Category selection
- Price range filter
- Search by name/brand/description
- Sorting options

### Order Form
- Delivery address: required
- City: required
- Postal code: optional
- Shipping method: standard/express/overnight

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance Optimizations

- Pagination for product listings
- Local storage for cart
- Debounced search
- Efficient database queries
- CSS media queries for responsive design

## Testing Accounts

### Admin Account
- Email: admin@electronicsstore.com
- Password: Admin123456

### Customer Account
- Email: customer1@email.com
- Password: Customer123

## Future Enhancements

- Payment gateway integration (Stripe, PayPal)
- Email notifications
- Product image uploads
- Advanced analytics
- Wishlist feature
- Product recommendations
- Admin dashboard
- Refund management
- Multi-language support

## Troubleshooting

### Database Connection Error
- Ensure MySQL is running
- Check .env file credentials
- Verify database exists

### CORS Error
- Ensure frontend and backend ports are correct
- Check CORS middleware in server.js

### Authentication Error
- Clear localStorage
- Check JWT secret matches
- Verify token expiration

## Support

For issues or questions, please contact the development team.

## License

MIT License
