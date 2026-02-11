# ELECTRONIC ORDERING SYSTEM - SETUP GUIDE

## Quick Start Guide

### Step 1: Database Setup

**Option A: Command Line**
```bash
cd database
mysql -u root -p < electronic_ordering_system.sql
```

**Option B: MySQL Workbench**
1. Open MySQL Workbench
2. Go to File > Open SQL Script
3. Select `electronic_ordering_system.sql`
4. Execute (Ctrl+Enter)

### Step 2: Backend Setup

**Windows PowerShell:**
```powershell
cd backend
npm install
# Edit .env file with your database credentials
npm start
```

**Mac/Linux Terminal:**
```bash
cd backend
npm install
# Edit .env file with your database credentials
npm start
```

**Expected Output:**
```
✓ Electronic Ordering System Backend running on port 5000
✓ Environment: development
✓ Database: electronic_ordering_system on localhost
✓ Visit http://localhost:5000/api/health to check server status
```

### Step 3: Frontend Setup

**Using Python 3:**
```bash
cd frontend
python -m http.server 8000
```

**Using Node.js:**
```bash
cd frontend
npx http-server -p 8000
```

**Using VS Code Live Server:**
1. Install Live Server extension
2. Right-click index.html
3. Select "Open with Live Server"

### Step 4: Access Application

1. Open browser: http://localhost:8000
2. Home page should load successfully
3. Click "Register" to create account

---

## Detailed Configuration

### MySQL Database Setup

**1. Create Database User (Optional but Recommended)**
```sql
CREATE USER 'estore_user'@'localhost' IDENTIFIED BY 'secure_password_123';
GRANT ALL PRIVILEGES ON electronic_ordering_system.* TO 'estore_user'@'localhost';
FLUSH PRIVILEGES;
```

**2. Update .env file:**
```
DB_HOST=localhost
DB_USER=estore_user
DB_PASSWORD=secure_password_123
DB_NAME=electronic_ordering_system
```

**3. Verify Database:**
```bash
mysql -u root -p
mysql> USE electronic_ordering_system;
mysql> SHOW TABLES;
mysql> DESC users;
```

### Backend Configuration

**.env File Details:**
```
# Server
PORT=5000                           # Server port
NODE_ENV=development                # Environment mode

# Database
DB_HOST=localhost                   # MySQL host
DB_USER=root                        # MySQL user
DB_PASSWORD=your_password           # MySQL password
DB_NAME=electronic_ordering_system  # Database name

# JWT
JWT_SECRET=change_this_secret_key   # JWT signing key
JWT_EXPIRE=7d                       # Token expiration time
```

**Install NPM Packages:**
```json
{
  "express": "^4.18.2",
  "mysql2": "^3.6.5",
  "bcrypt": "^5.1.1",
  "jsonwebtoken": "^9.1.2",
  "dotenv": "^16.3.1",
  "cors": "^2.8.5",
  "body-parser": "^1.20.2"
}
```

---

## Testing the System

### Test Account Credentials

**Admin Account:**
- Email: admin@electronicsstore.com
- Password: Admin123456

**Customer Account:**
- Email: customer1@email.com
- Password: Customer123

### API Testing with Postman

**1. Register New User**
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "username": "testuser",
  "email": "test@example.com",
  "password": "TestPass123",
  "first_name": "Test",
  "last_name": "User"
}
```

**2. Login**
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "TestPass123"
}
```

**3. Get Products**
```
GET http://localhost:5000/api/products?page=1&limit=10
```

**4. Get Product Details**
```
GET http://localhost:5000/api/products/1
```

**5. Create Order (with Token)**
```
POST http://localhost:5000/api/orders
Authorization: Bearer {token_from_login}
Content-Type: application/json

{
  "items": [
    {"product_id": 1, "quantity": 2}
  ],
  "delivery_address": "123 Main St",
  "delivery_city": "New York",
  "shipping_method": "standard"
}
```

---

## Frontend Integration Test

### Manual Testing Checklist

**Authentication:**
- [ ] Register new user
- [ ] Login with credentials
- [ ] Update profile
- [ ] Logout successfully

**Shopping:**
- [ ] View products
- [ ] Search products
- [ ] Filter by category
- [ ] Filter by price
- [ ] View product details
- [ ] Add to cart
- [ ] Update cart quantity
- [ ] Remove from cart

**Checkout:**
- [ ] Place order
- [ ] View order confirmation
- [ ] Check order history

**Reviews:**
- [ ] Write review
- [ ] Edit review
- [ ] Delete review

### Browser Console Test

```javascript
// Check API connection
fetch('http://localhost:5000/api/health')
  .then(r => r.json())
  .then(d => console.log(d))

// Check localStorage
console.log(localStorage)

// Check cart
console.log(JSON.parse(localStorage.getItem('shoppingCart')))
```

---

## Troubleshooting

### Database Connection Error
**Error:** "connect ECONNREFUSED 127.0.0.1:3306"

**Solution:**
1. Ensure MySQL is running
```bash
# Windows
net start MySQL80

# Mac
brew services start mysql

# Linux
sudo systemctl start mysql
```

2. Check .env credentials
3. Verify MySQL is on port 3306

### Port Already in Use
**Error:** "listen EADDRINUSE: address already in use :::5000"

**Solution:**
```bash
# Find process using port
lsof -i :5000

# Kill process
kill -9 {PID}

# Or use different port
PORT=5001 npm start
```

### CORS Error
**Error:** "Access to XMLHttpRequest has been blocked by CORS policy"

**Solution:**
1. Ensure backend CORS is enabled
2. Verify frontend URL in CORS config
3. Check request headers

### Frontend Not Connecting
**Error:** Network request fails

**Solution:**
```javascript
// Check API_BASE_URL in config.js
const CONFIG = {
    API_BASE_URL: 'http://localhost:5000/api'
};
```

### Module Not Found
**Error:** "Cannot find module"

**Solution:**
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

---

## Performance Optimization

### Backend

**1. Enable Compression:**
```javascript
const compression = require('compression');
app.use(compression());
```

**2. Add Caching Headers:**
```javascript
app.use((req, res, next) => {
    res.setHeader('Cache-Control', 'public, max-age=3600');
    next();
});
```

**3. Database Query Optimization:**
- Use indexes
- Implement pagination
- Select only needed columns

### Frontend

**1. Minify CSS/JS:**
- Use build tools (Webpack, Parcel)
- Remove unused code

**2. Optimize Images:**
- Compress images
- Use WebP format
- Lazy load images

**3. Caching:**
- Use browser caching
- LocalStorage for cart
- Service Worker ready

---

## Deployment Instructions

### Heroku Deployment

**1. Install Heroku CLI**
```bash
# Download from heroku.com/cli
heroku login
```

**2. Create Heroku App**
```bash
cd backend
heroku create estore-app
```

**3. Add Environment Variables**
```bash
heroku config:set DB_HOST=your_db_host
heroku config:set DB_USER=your_db_user
heroku config:set DB_PASSWORD=your_db_password
heroku config:set JWT_SECRET=your_secret
```

**4. Deploy**
```bash
git push heroku main
```

### AWS EC2 Deployment

**1. Create EC2 Instance**
- Choose Node.js AMI
- Open ports 80, 443, 5000

**2. Connect and Setup**
```bash
ssh -i key.pem ec2-user@public_ip
sudo yum update
sudo yum install nodejs npm mysql
```

**3. Clone Repository**
```bash
git clone https://github.com/your-repo.git
cd backend
npm install
```

**4. Setup MySQL**
```bash
sudo mysql -u root < database/electronic_ordering_system.sql
```

**5. Start Application**
```bash
npm start
```

---

## Database Backup & Restore

### Create Backup
```bash
mysqldump -u root -p electronic_ordering_system > backup.sql
```

### Restore from Backup
```bash
mysql -u root -p electronic_ordering_system < backup.sql
```

### Automated Backup (Linux Cron)
```bash
# Add to crontab (crontab -e)
0 2 * * * mysqldump -u root -ppassword electronic_ordering_system > /backups/estore_$(date +\%Y\%m\%d).sql
```

---

## Security Checklist

- [ ] Change JWT secret in production
- [ ] Use strong database password
- [ ] Enable HTTPS/SSL
- [ ] Set proper CORS origins
- [ ] Implement rate limiting
- [ ] Set up firewall rules
- [ ] Regular database backups
- [ ] Monitor error logs
- [ ] Update dependencies
- [ ] Use environment variables
- [ ] Enable database encryption
- [ ] Setup automated security scanning

---

## Monitoring & Maintenance

### Server Monitoring
```javascript
// Add to server.js
setInterval(() => {
    console.log('Memory Usage:', process.memoryUsage());
}, 60000);
```

### Database Maintenance
```sql
-- Optimize tables
OPTIMIZE TABLE users;
OPTIMIZE TABLE products;
OPTIMIZE TABLE orders;

-- Check table status
CHECK TABLE users;

-- Repair if needed
REPAIR TABLE users;
```

### Log Monitoring
```bash
# Tail logs
tail -f app.log

# Check error logs
grep ERROR app.log

# Clear old logs
find . -name "*.log" -mtime +30 -delete
```

---

## Support & Contact

**Documentation:** See PROJECT_REPORT.md
**API Reference:** See README.md
**Issues:** Check troubleshooting section

---

**Last Updated:** February 9, 2026
**Version:** 1.0.0
**Status:** Complete
