# EasySpot

A modern, full-stack web application designed to streamline parking slot management and booking. Built with a robust Node.js backend and a lightweight, neon-themed Vanilla JS frontend.

![Project Status](https://img.shields.io/badge/status-active-success.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## ✨ Key Features

- **🔐 Role-Based Authentication**
  - Secure JWT-based login and registration.
  - Distinct dashboards for **Admins** and **Users**.

- **🏎️ Real-Time Slot Management**
  - **Admins** can add and monitor parking slots.
  - **Users** can check real-time availability for specific time ranges.

- **📅 Smart Booking Engine**
  - Conflict-free reservation system.
  - Automatic price calculation.
  - Users can view and cancel their active bookings.

- **🎨 Premium UI/UX**
  - Responsive "Deep Space" neon aesthetic.
  - Glassmorphism effects and smooth micro-interactions.

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3 (Custom Glassmorphism), JavaScript (ES6+ Module Pattern)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Auth**: JSON Web Tokens (JWT) & bcryptjs

## 🚀 Getting Started

### Prerequisites
- Node.js (v14+)
- MongoDB Atlas URI or Local MongoDB

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/smart-parking-system.git
    cd smart-parking-system
    ```

2.  **Setup Backend**
    ```bash
    cd backend
    npm install
    ```
    *Create a `.env` file in `backend/` with:*
    ```env
    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=your_jwt_secret
    ```

3.  **Run the Server**
    ```bash
    cd backend
    node server.js
    ```

4.  **Launch Frontend**
    - Open `frontend/index.html` in your browser.
