The Monarch Collection

A full-stack luxury e-commerce platform built for a modern fashion brand. The platform provides customers with a refined shopping experience while giving administrators complete control over products, inventory, orders, customers, and store settings.

Features

Customer Storefront

* Responsive luxury-focused storefront
* Homepage with featured products and categories
* Product catalogue
* Product details and multiple product images
* Product variants and inventory
* Shopping cart
* Quantity management
* Checkout
* Delivery and pickup fulfillment options
* Dynamic delivery fees
* Pickup location and pickup hours
* Order confirmation
* Customer order information
* WhatsApp customer communication

 Payments

* Paystack payment integration
* Secure payment initialization
* Payment verification
* Paystack webhook handling
* Automatic order payment status updates
* Payment callback handling

 Admin Dashboard

Administrators can manage the store through a dedicated dashboard.

* Administrator authentication
* JWT-based authentication
* Dashboard statistics
* Product management
* Product image management
* Product variants and inventory
* Category management
* Order management
* Customer management
* Store settings
* Delivery configuration
* Pickup location configuration

 Security

* Password hashing with bcrypt
* JWT authentication
* Protected administrator routes
* Role-based administrator access
* API rate limiting
* CORS configuration
* Helmet security headers
* Paystack webhook signature verification
* Environment variable configuration for sensitive credentials

Tech Stack

 Frontend

* React
* Vite
* React Router
* CSS

 Backend

* Node.js
* Express.js
* PostgreSQL
* `pg`
* JWT
* bcrypt

 Integrations

* Paystack
* WhatsApp
* SMTP email service

 Deployment

The frontend and backend are deployed separately and communicate through a REST API.

 Project Structure

```text
The-Monarch-Collection/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   └── admin/
│   │   ├── services/
│   │   ├── context/
│   │   └── config/
│   │
│   └── ...
│
└── backend/
    ├── config/
    ├── controllers/
    ├── middleware/
    ├── models/
    ├── routes/
    ├── utils/
    └── ...
```

 Getting Started

 Prerequisites

Make sure you have the following installed:

* Node.js
* npm
* PostgreSQL

You will also need a Paystack account if you want to test the payment functionality.

 Installation

 1. Clone the repository

```bash
git clone <your-repository-url>
cd The-Monarch-Collection
```

 2. Install backend dependencies

```bash
cd backend
npm install
```

 3. Install frontend dependencies

```bash
cd ../frontend
npm install
```

 Environment Variables

The backend requires environment variables for sensitive configuration.

Example:

```env
PORT=5000

DATABASE_URL=your_database_connection_string

JWT_SECRET=your_jwt_secret

PAYSTACK_SECRET_KEY=your_paystack_secret_key

FRONTEND_URL=your_frontend_url

SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
```

Do not commit your `.env` file or any secret credentials to GitHub.

 Database

The application uses PostgreSQL for storing:

* Users
* Products
* Product categories
* Product variants
* Product images
* Orders
* Order items
* Payments
* Store settings

Create the required PostgreSQL database and run the project's database/schema setup before starting the application.

 Running the Application

 Start the backend

```bash
cd backend
npm start
```

The API runs on:

```text
http://localhost:5000
```

 Start the frontend

```bash
cd frontend
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

 Administrator Setup

The application includes a first-time administrator setup system.

After deployment, the store owner can visit:

```text
/admin/setup
```

to create the first administrator account.

Once an administrator already exists, the setup endpoint prevents another administrator from being created through the initial setup process.

Administrators can then sign in through:

```text
/admin/login
```

and access the administration dashboard.

 API Overview

The backend provides REST API endpoints for:

```text
/api/auth
/api/products
/api/categories
/api/orders
/api/payments
/api/users
/api/settings
/api/admin
/api/admin/orders
/api/admin/customers
```

 Payment Flow

The checkout process follows this general flow:

```text
Customer adds products
        ↓
Checkout
        ↓
Order created
        ↓
Paystack payment initialized
        ↓
Customer completes payment
        ↓
Paystack webhook
        ↓
Payment verified
        ↓
Order payment status updated
        ↓
Customer receives confirmation
```

The cart is not cleared before successful payment verification.

 Fulfillment

Customers can choose between:

 Delivery

The customer provides their delivery information and the configured delivery fee is added to the order.

 Pickup

The customer can collect their order from the configured pickup location during the configured pickup hours.

 Future Improvements

Possible future improvements include:

* Customer accounts and order history
* Password reset functionality
* Product reviews and ratings
* Advanced product filtering
* Discount and coupon system
* Sales analytics
* Multiple administrator roles
* Automated customer notifications
* Improved image storage and optimization
* Additional payment options
* Enhanced mobile experience
