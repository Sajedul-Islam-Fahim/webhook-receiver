# Webhook Receiver

A full-stack Webhook Receiver developer tool built with Laravel API & React.

## Projects

| Project | Tech | Description |
|---|---|---|
| `webhook-receiver-api` | Laravel 10 + Sanctum | REST API backend |
| `webhook-receiver-web` | React 19 + Vite | Frontend SPA |

## Features

- Unique webhook endpoint per user
- Store full payload (headers, body, method, IP, query params)
- View logs with filtering (method, status, date)
- Retry webhook (resend payload to target URL)
- Real-time updates (polling every 3 seconds)
- Request inspector (full headers, body, method viewer)
- Webhook endpoint enable/disable
- Auto-delete old logs (configurable)
- Response status tracking

## Tech Stack

- **Backend:** Laravel 10, MySQL, Sanctum
- **Frontend:** React 19, Vite, Zustand, Axios

## Getting Started

### Setup API
```bash
cd webhook-receiver-api
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate
php artisan serve
```

### Setup Web
```bash
cd webhook-receiver-web
npm install
npm run dev
```

## Author

**Sajedul Islam Fahim**
GitHub: [@Sajedul-Islam-Fahim](https://github.com/Sajedul-Islam-Fahim)
