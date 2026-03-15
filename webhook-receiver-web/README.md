# Webhook Receiver Web

React frontend for Webhook Receiver developer tool.

## Tech Stack

- **Framework:** React 19
- **Build Tool:** Vite
- **HTTP Client:** Axios
- **Routing:** React Router DOM
- **State Management:** Zustand
- **Notifications:** React Hot Toast
- **Icons:** Lucide React

## Pages

- `/` — Dashboard with stats
- `/endpoints` — Webhook endpoint management
- `/endpoints/:id/logs` — Logs with real-time polling
- `/endpoints/:id/logs/:logId` — Request inspector & retry

## Features

- Real-time log updates (polling every 3 seconds)
- Full request inspector (headers, body, query params)
- Retry webhook with history
- Filter logs by method, status, date
- Pagination

## Author

**Sajedul Islam Fahim**
GitHub: [@Sajedul-Islam-Fahim](https://github.com/Sajedul-Islam-Fahim)
