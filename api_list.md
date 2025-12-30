# API Documentation

Base URL: `http://localhost:5000/api`

## Authentication (`/auth`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/register` | Register a new user | No |
| `POST` | `/login` | Login user | No |
| `POST` | `/logout` | Logout user | No |
| `GET` | `/me` | Get current user info | Yes |
| `POST` | `/forgotpassword` | Initiate password reset | No |
| `PUT` | `/resetpassword/:resettoken` | Reset password with token | No |

## Alerts (`/alerts`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Get all alerts | Yes |
| `POST` | `/` | Create a new alert | Yes (Admin) |
| `PUT` | `/read` | Mark all alerts as read | Yes |
| `PUT` | `/:id/hide` | Hide a specific alert | Yes |
| `DELETE` | `/:id` | Delete an alert | Yes (Admin) |

## Reports (`/reports`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/` | Submit a new report | Yes |
| `GET` | `/` | Get all reports | Yes |
| `PUT` | `/:id/resolve` | Mark a report as resolved | Yes |
| `DELETE` | `/:id` | Delete a report | Yes |

## Crops (`/crops`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Get all crops | Yes |
| `POST` | `/` | Create a new crop | Yes |
| `PUT` | `/:id/disease` | Add a disease to a crop | Yes |
| `DELETE` | `/:id` | Delete a crop | Yes |
| `DELETE` | `/:id/disease/:diseaseId` | Delete a disease from a crop | Yes |

## Groups (Unmounted)
*Note: `groupRoutes.js` exists but is currently not mounted in `server.js`.*

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/create` | Create a new group | Yes |
| `POST` | `/join` | Join a group | Yes |
| `GET` | `/` | Get groups | Yes |

## Authentication Mechanism
The API uses **Session-based authentication** (Cookies). Ensure credential inclusions (`credentials: true` in CORS/Axios) for all protected requests.
