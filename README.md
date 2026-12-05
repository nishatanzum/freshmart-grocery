# FreshMart – Cloud-Based Online Grocery Shopping and Management System

FreshMart is a web-based grocery shopping and management system that allows customers to browse grocery products, search and filter items, add products to a shopping cart, and place orders online.

The application uses **Node.js, Express.js, MySQL, HTML, CSS, and JavaScript**. It provides REST API endpoints to communicate with the MySQL database and manages product information, customer orders, and inventory stock.

---

## 1. Project Overview

FreshMart aims to simplify the online grocery shopping process by providing an easy-to-use interface and a centralized database for managing grocery products and customer orders.

### Key Features

- **Product Listing:** Display available grocery products with images, prices, descriptions, and stock information.
- **Product Search:** Search for grocery products by name.
- **Category Filtering:** Browse products by categories.
- **Shopping Cart:** Add products to the cart and manage quantities.
- **Checkout:** Submit customer information and place grocery orders.
- **Order Management:** Store customer orders and order details in the database.
- **Inventory Management:** Automatically update product stock after successful order placement.
- **REST API:** Connect the frontend application with the backend server and MySQL database.

---

## 2. Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive layout |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime environment |
| Express.js | Web server and REST API |
| MySQL 8.0 | Relational database |
| mysql2 | MySQL database connectivity |
| dotenv | Environment variable management |

---

## 3. Project Directory Structure

```text
freshmart-grocery/
│
├── database/
│   └── schema.sql
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

**Directory Description:**

- `database/schema.sql` – Creates the database, tables, and sample grocery products.
- `public/` – Contains the frontend HTML, CSS, and JavaScript files.
- `.env.example` – Provides an example of the required environment variables.
- `.gitignore` – Excludes sensitive and unnecessary files from Git.
- `package.json` – Contains project dependencies and npm scripts.
- `server.js` – Runs the Express backend and handles API requests.
- `README.md` – Contains project documentation and installation instructions.

---

## 4. System Requirements

Before installing the project, make sure the following software is installed:

| Software | Recommended Version |
|---|---|
| Node.js | v18 or later |
| npm | Included with Node.js |
| MySQL Server | 8.0 or later |
| Git | Latest stable version |
| Code Editor | Visual Studio Code (recommended) |

Check Node.js and npm installation:

```bash
node -v
npm -v
```

Check Git installation:

```bash
git --version
```

Make sure the MySQL Server is installed and running before starting the application.

---

## 5. Installation and Setup Guide

Follow these steps to install and run FreshMart locally.

### Step 1: Clone the Repository

Open your terminal and execute:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd freshmart-grocery
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with the actual GitHub repository URL.

### Step 2: Install Dependencies

Install all required Node.js packages:

```bash
npm install
```

This command installs the dependencies defined in `package.json`.

### Step 3: Configure MySQL Database

Make sure your MySQL Server is running.

Log in to MySQL:

**macOS:**

```bash
/usr/local/mysql/bin/mysql -u root -p
```

**Windows/Linux (if MySQL is added to PATH):**

```bash
mysql -u root -p
```

Enter your MySQL root password when prompted.

Exit the MySQL monitor:

```sql
EXIT;
```

### Step 4: Import the Database

From the project root directory, execute:

**macOS:**

```bash
/usr/local/mysql/bin/mysql -u root -p < database/schema.sql
```

**Windows/Linux:**

```bash
mysql -u root -p < database/schema.sql
```

Enter your MySQL password.

The SQL script creates the following database:

```text
freshmart_db
```

It also creates the required tables and inserts sample grocery products.

The database contains four main tables:

| Table | Description |
|---|---|
| products | Stores grocery product information and stock |
| customers | Stores customer information |
| orders | Stores customer order records |
| order_items | Stores individual products included in each order |

### Step 5: Configure Environment Variables

Create a file named `.env` in the root directory of the project.

Copy the following configuration:

```env
PORT=3000

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=freshmart_db
```

Replace `your_mysql_password` with your actual MySQL root password.

**Important:**
- Do not include quotation marks around the password unless required by your environment.
- Make sure the `.env` file is in the same directory as `server.js`.
- Never upload your actual `.env` file or database password to GitHub.
- The `.env.example` file can be used as a configuration template.

### Step 6: Start the Application

Run the following command:

```bash
npm start
```

If the configuration is correct, the terminal should display:

```text
FreshMart running at http://localhost:3000
```

The application is now running locally.

### Step 7: Open the Website

Open your web browser and visit:

**Website:**

http://localhost:3000

**Health Check API:**

http://localhost:3000/api/health

**Products API:**

http://localhost:3000/api/products

A successful database health check returns:

```json
{
  "status": "ok",
  "database": "connected"
}
```

The products API returns a JSON list of available grocery products.

---

## 6. API Endpoints

The backend provides REST API functionality for communicating with the database.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check server and database connectivity |
| GET | `/api/products` | Retrieve grocery products |
| POST | `/api/products` | Create a product |
| POST | `/api/orders` | Place a customer order |
| GET | `/api/orders` | Retrieve order records |

**Note:** API requests should be tested using the appropriate HTTP method and request body.

---

## 7. Database and Order Processing

FreshMart uses MySQL as its relational database.

When a customer places an order:

1. The customer selects grocery products.
2. Selected products are added to the shopping cart.
3. The customer enters the required checkout information.
4. The backend processes the order request.
5. Customer and order information are stored in the database.
6. Individual order items are recorded in the `order_items` table.
7. Product stock is updated after successful order placement.

### Example Database Queries

Select the database:

```sql
USE freshmart_db;
```

View all products:

```sql
SELECT * FROM products;
```

View all customers:

```sql
SELECT * FROM customers;
```

View all orders:

```sql
SELECT * FROM orders;
```

View order details:

```sql
SELECT * FROM order_items;
```

Check product inventory:

```sql
SELECT name, stock FROM products;
```

---

## 8. Troubleshooting

### Problem 1: Port 3000 Already in Use

If you see:

```text
Error: listen EADDRINUSE: address already in use :::3000
```

Stop the process using port 3000.

**macOS/Linux:**

```bash
kill -9 $(lsof -ti tcp:3000)
```

Then restart:

```bash
npm start
```

Alternatively, configure another available port in `.env`.

### Problem 2: Database Connection Failed

Check the following:

- MySQL Server is running.
- The database `freshmart_db` exists.
- The `.env` file is in the project root directory.
- The database username and password are correct.
- The database host and port are correct.

Test the MySQL login:

```bash
mysql -h 127.0.0.1 -P 3306 -u root -p
```

### Problem 3: Could Not Load Products

Check the backend health endpoint:

```text
http://localhost:3000/api/health
```

If the database is connected, check:

```text
http://localhost:3000/api/products
```

Also make sure the SQL database schema has been imported successfully.

### Problem 4: Missing Dependencies

If Node.js reports that a module cannot be found, run:

```bash
npm install
```

Then restart the application.

---

## 9. Security Notes

This project is intended for academic demonstration and local development.

Before deploying it to a production environment, consider implementing:

- Secure authentication and authorization.
- Input validation and sanitization.
- Protected administrative endpoints.
- Secure password storage.
- HTTPS configuration.
- Production database credentials and access controls.
- Appropriate error handling and logging.

Do not commit `.env` files, passwords, or other sensitive credentials to the repository.

---

## 10. Future Enhancements

Potential improvements for future development include:

- Cloud deployment using AWS EC2.
- Cloud database integration.
- Customer registration and login.
- Administrative dashboard.
- Online payment gateway integration.
- Order tracking and status updates.
- Email notifications.
- Advanced inventory and sales reporting.

---

## 11. Project Information

**Project Name:** FreshMart – Cloud-Based Online Grocery Shopping and Management System

**Project Type:** Academic Cloud Computing Project

**Application Type:** Full-Stack Web Application

**Backend:** Node.js and Express.js

**Database:** MySQL

**Frontend:** HTML, CSS, and JavaScript

**Local Development URL:** http://localhost:3000

---

## 12. License

This project is developed for academic and educational purposes.

---

**FreshMart – Making Everyday Grocery Shopping Easier!**