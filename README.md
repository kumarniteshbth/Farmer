# Real-Time Pest and Disease Alert System for Farmers

A MERN stack web application designed to help farmers collaborate, report, and receive real-time alerts about pest and disease outbreaks.

## Features
- **User Authentication**: Secure Login/Register with Role-Based Access (Farmer/Admin).
- **Real-Time Alerts**: Instant alerts via Socket.IO. Admins can broadcast alerts to farmers.
- **Reporting System**: Farmers can log pest/disease occurrences with severity levels.
- **Group Collaboration**: Create and join groups to share information with local farmers.
- **Analytics & Dashboard**: Visual insights into pest spread and severity.

## Tech Stack
- **Frontend**: React.js, Redux Toolkit, React Router, Axios, CSS.
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, Socket.IO.
- **Authentication**: Express Session & Cookies.

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or cloud URI)

## Setup Instructions

### 1. Backend Setup
```bash
cd backend
npm install
# Ensure MongoDB is running locally
npm start
```
Server runs on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Client runs on `http://localhost:5173`.

## Folder Structure
- `backend/`: Node.js/Express server, Models, Routes, Controllers.
- `frontend/`: React application, Redux store, Pages, Components.

## Usage
1. Register as a **Farmer** to report pests and view alerts.
2. Register as an **Admin** to broadcast alerts.
3. Use multiple browser windows to test real-time alerts (Alerts appear instantly without refresh).
