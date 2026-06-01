# 🛒 E-commerce Product Catalog API

A production-level RESTful API for an e-commerce product catalog built with **Node.js**, **Express.js**, **MongoDB Atlas**, and **JWT Authentication**. Follows strict **MVC architecture** with clean, beginner-friendly code.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [How to Test with Postman](#how-to-test-with-postman)
- [How JWT Authentication Works](#how-jwt-authentication-works)
- [How Middleware Works](#how-middleware-works)
- [Deployment on Render](#deployment-on-render)
- [Screenshots](#screenshots)

---

## 📌 Project Overview

This API allows users to:
- **Register and login** with JWT-based authentication
- **Create, read, update, and delete** products
- **Search** products by title
- **Filter** products by category and price range
- **Sort** products by price or date
- **Paginate** results for better performance

---

## ✨ Features

- ✅ JWT Authentication (Register / Login / Protected Routes)
- ✅ Full CRUD for Products
- ✅ Search, Filter, Sort, and Pagination
- ✅ Password hashing with bcryptjs
- ✅ Input validation with express-validator
- ✅ Global error handling middleware
- ✅ Morgan HTTP request logger
- ✅ CORS enabled
- ✅ MVC Architecture
- ✅ MongoDB Atlas integration
- ✅ Deployment-ready for Render

---

## 🛠 Technologies Used

| Technology         | Purpose                          |
|--------------------|----------------------------------|
| Node.js            | JavaScript runtime               |
| Express.js         | Web framework                    |
| MongoDB Atlas      | Cloud database                   |
| Mongoose           | MongoDB ODM                      |
| JWT                | Authentication tokens            |
| bcryptjs           | Password hashing                 |
| dotenv             | Environment variable management  |
| cors               | Cross-Origin Resource Sharing    |
| morgan             | HTTP request logger              |
| express-validator  | Input validation                 |
| nodemon            | Auto-restart in development      |

---

## 📁 Project Structure

```
ecommerce-product-catalog-api/
│
├── config/
│   └── db.js                  # MongoDB connection setup
│
├── controllers/
│   ├── authController.js      # Register, Login, Profile logic
│   └── productController.js   # CRUD + Search/Filter/Sort logic
│
├── middleware/
│   ├── authMiddleware.js      # JWT token verification
│   ├── errorMiddleware.js     # Global error handler
│   └── validateMiddleware.js  # Input validation rules
│
├── models/
│   ├── User.js                # User schema with password hashing
│   └── Product.js             # Product schema with validations
│
├── routes/
│   ├── authRoutes.js          # Auth route definitions
│   └── productRoutes.js       # Product route definitions
│
├── utils/
│   └── generateToken.js       # JWT token generator
│
├── .env                       # Environment variables (not committed)
├── .gitignore                 # Files to ignore in git
├── package.json               # Project dependencies
├── server.js                  # App entry point
├── postman_collection.json    # Postman test collection
└── README.md                  # This file
```

---

## 🚀 Installation

### Step 1: Clone the repository
```bash
git clone https://github.com/yourusername/ecommerce-product-catalog-api.git
cd ecommerce-product-catalog-api
```

### Step 2: Install dependencies
```bash
npm install
```

### Step 3: Set up environment variables
Create a `.env` file in the root directory (see [Environment Variables](#environment-variables) section).

### Step 4: Run the server

**Development mode** (with auto-restart):
```bash
npm run dev
```

**Production mode**:
```bash
npm start
```

The server will start at: `http://localhost:5000`

---

## 🔐 Environment Variables

Create a `.env` file in the project root with these variables:

```env
# Server
PORT=5000

# MongoDB Atlas - Replace with your actual connection string
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/<dbname>?retryWrites=true&w=majority

# JWT
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Environment
NODE_ENV=development
```

### How to get your MongoDB Atlas URI:
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account and cluster
3. Click **Connect** → **Connect your application**
4. Copy the connection string and replace `<username>`, `<password>`, `<dbname>`

---

## 📡 API Endpoints

### Base URL: `http://localhost:5000/api`

---

### 🔑 Authentication Routes

| Method | Endpoint             | Access  | Description              |
|--------|----------------------|---------|--------------------------|
| POST   | `/auth/register`     | Public  | Register a new user      |
| POST   | `/auth/login`        | Public  | Login and get JWT token  |
| GET    | `/auth/profile`      | Private | Get current user profile |

---

### 📦 Product Routes

| Method | Endpoint             | Access  | Description                        |
|--------|----------------------|---------|------------------------------------|
| POST   | `/products`          | Private | Create a new product               |
| GET    | `/products`          | Public  | Get all products (with filters)    |
| GET    | `/products/:id`      | Public  | Get a single product by ID         |
| PUT    | `/products/:id`      | Private | Update a product (creator only)    |
| DELETE | `/products/:id`      | Private | Delete a product (creator only)    |

---

### 🔍 Query Parameters for GET /api/products

| Parameter  | Type   | Example                    | Description                    |
|------------|--------|----------------------------|--------------------------------|
| `search`   | string | `?search=laptop`           | Search by product title        |
| `category` | string | `?category=electronics`    | Filter by category             |
| `minPrice` | number | `?minPrice=100`            | Minimum price filter           |
| `maxPrice` | number | `?maxPrice=1000`           | Maximum price filter           |
| `sortBy`   | string | `?sortBy=price`            | Sort field (price, createdAt)  |
| `order`    | string | `?order=asc`               | Sort order (asc or desc)       |
| `page`     | number | `?page=2`                  | Page number (default: 1)       |
| `limit`    | number | `?limit=5`                 | Items per page (default: 10)   |

**Full example:**
```
GET /api/products?search=laptop&category=electronics&minPrice=500&maxPrice=2000&sortBy=price&order=asc&page=1&limit=10
```

---

## 🧪 How to Test with Postman

### Method 1: Import the Collection
1. Open Postman
2. Click **Import** → select `postman_collection.json`
3. The collection will load with all pre-configured requests

### Method 2: Manual Testing

**Step 1: Register a user**
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Step 2: Copy the token from the response**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Step 3: Use the token in protected requests**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Step 4: Create a product**
```
POST http://localhost:5000/api/products
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "title": "Apple MacBook Pro 14",
  "description": "Powerful laptop with M3 chip, 16GB RAM, 512GB SSD.",
  "category": "electronics",
  "price": 1999.99,
  "stock": 50,
  "imageUrl": "https://example.com/macbook.jpg"
}
```

---

## 🔐 How JWT Authentication Works

```
1. User registers/logs in → Server creates a JWT token
2. Token contains: { id: userId } + expiry
3. Token is signed with JWT_SECRET (only server knows this)
4. Client stores the token (localStorage or memory)
5. Client sends token in every protected request:
   Authorization: Bearer <token>
6. Server's protect middleware:
   a. Extracts token from header
   b. Verifies signature using JWT_SECRET
   c. Decodes user ID from token
   d. Fetches user from database
   e. Attaches user to req.user
   f. Calls next() → controller runs
```

---

## ⚙️ How Middleware Works

```
Request → Morgan Logger → CORS → express.json()
       → Route Match
       → [protect middleware] (if private route)
           → Verify JWT token
           → Attach req.user
       → [validateMiddleware] (if validation needed)
           → Check input fields
           → Return 400 if invalid
       → Controller Function
           → Business logic
           → Database operations
           → Send response
       → [errorMiddleware] (if error thrown)
           → Format error
           → Send error response
```

---

## 🌐 Deployment on Render

### Step 1: Push code to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/your-repo.git
git push -u origin main
```

### Step 2: Deploy on Render
1. Go to [render.com](https://render.com) and sign up
2. Click **New** → **Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add Environment Variables (same as your `.env` file):
   - `MONGO_URI` = your MongoDB Atlas URI
   - `JWT_SECRET` = your secret key
   - `NODE_ENV` = production
6. Click **Deploy**

---

## 📸 Screenshots

> Add screenshots of your Postman tests here

| Register User | Login User |
|---------------|------------|
| ![Register](screenshots/register.png) | ![Login](screenshots/login.png) |

| Get All Products | Create Product |
|-----------------|----------------|
| ![Products](screenshots/products.png) | ![Create](screenshots/create.png) |

---

## 👨‍💻 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

---

## 📄 License

This project is licensed under the MIT License.
