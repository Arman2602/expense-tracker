# Expense Tracker

A full-stack expense management application built using the MERN stack. It allows users to manage transactions, set monthly budgets, monitor expenses, and view financial reports through a responsive web interface.

**Live Demo:** https://expense-tracker-bice-xi.vercel.app/

## Features

### Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Protected API routes.

### Transaction Management
- Create, view, update, and delete transactions.
- Categorize income and expenses.
- Search and filter transactions.
- Pagination support.

### Budget Management
- Create and manage monthly budgets.
- Track spending against category budgets.
- View remaining budget and spending percentages.

### Dashboard and Reports
- Financial overview and expense summaries.
- Income and expense tracking.
- Visual reports for monitoring financial activity.

### Data Management
- Export transactions and budgets as JSON.
- Import previously exported data.
- Clear transaction and budget data.

### Additional Implementation
- Input validation using Zod.
- Centralized error handling.
- API rate limiting.
- Helmet security middleware.
- User-specific data access and authorization.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Routing | React Router |
| State Management | Context API, useReducer |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Validation | Zod |
| HTTP Client | Axios |
| Deployment | Vercel, Render |
| Database Hosting | MongoDB Atlas |

## Project Structure

```text
expense-tracker/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── app.js
│   └── package.json
│
├── src/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── pages/
│   ├── reducers/
│   └── services/
│
├── public/
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Arman2602/expense-tracker.git
cd expense-tracker
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Configure frontend environment variables

Create a `.env` file in the project root:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Start the frontend

```bash
npm run dev
```

### 5. Install backend dependencies

Open another terminal:

```bash
cd backend
npm install
```

### 6. Configure backend environment variables

Create a `.env` file inside the `backend` directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

Replace the placeholder values with your own configuration. Never commit actual credentials or `.env` files to GitHub.

### 7. Start the backend

```bash
npm start
```

The frontend will run on the Vite development server, and the backend will run on port 5000.

## Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

## Future Improvements

- Improved UI and user experience.
- Additional financial analytics.
- Enhanced reporting and visualization.

## Author

**Arman Ansari**

GitHub: https://github.com/Arman2602

