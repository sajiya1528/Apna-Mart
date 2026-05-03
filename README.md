# Apna Mart - Grocery E-Commerce Application

Apna Mart is a full-stack grocery e-commerce application built with modern web technologies. It features a clean, responsive UI suitable for mobile and desktop, inspired by popular grocery apps like Blinkit and Zepto.

## Tech Stack
- **Frontend**: Angular 17, HTML, Vanilla CSS, TypeScript
- **Backend**: Node.js, Express.js
- **Database**: JSON file (fs module)

## Features
- **Modern UI**: Clean, vibrant, and dynamic design with animations.
- **Product Discovery**: Home page with featured products, product listing page with search and category filters.
- **Cart Management**: Add/remove products, update quantities, calculate total price.
- **Authentication**: JWT-based login and signup.
- **Checkout**: Seamless checkout experience.
- **Responsive**: Works perfectly on desktop and mobile screens.

## Project Structure
- `backend/`: Node.js Express API and JSON database.
- `frontend/`: Angular 17 application.

## Prerequisites
- Node.js (v18+ recommended)
- Angular CLI (`npm install -g @angular/cli`)

## Setup Instructions

### 1. Backend Setup
1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   The backend will run on `http://localhost:3000`.

### 2. Frontend Setup
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Angular development server:
   ```bash
   npm start
   ```
   or
   ```bash
   ng serve
   ```
4. Open your browser and navigate to `http://localhost:4200` to view the application.

## Usage
1. Sign up for a new account or login.
2. Browse products on the home page or search for specific items.
3. Click "ADD" to add items to your cart. You can also adjust quantities.
4. Go to the cart to review your items and total bill.
5. Proceed to checkout and place your order.
