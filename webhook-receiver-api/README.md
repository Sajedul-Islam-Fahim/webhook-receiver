# Webhook Receiver API

REST API backend for Webhook Receiver built with Laravel 10 and Sanctum.

## API Endpoints

### Auth

| Method | Endpoint        | Description  |
| ------ | --------------- | ------------ |
| POST   | `/api/register` | Register     |
| POST   | `/api/login`    | Login        |
| POST   | `/api/logout`   | Logout       |
| GET    | `/api/me`       | Current user |

### Endpoints

| Method | Endpoint              | Description       |
| ------ | --------------------- | ----------------- |
| GET    | `/api/endpoints`      | Get all endpoints |
| POST   | `/api/endpoints`      | Create endpoint   |
| PUT    | `/api/endpoints/{id}` | Update endpoint   |
| DELETE | `/api/endpoints/{id}` | Delete endpoint   |

### Logs

| Method | Endpoint                                 | Description    |
| ------ | ---------------------------------------- | -------------- |
| GET    | `/api/endpoints/{id}/logs`               | Get logs       |
| GET    | `/api/endpoints/{id}/logs/{logId}`       | Get log detail |
| DELETE | `/api/endpoints/{id}/logs/{logId}`       | Delete log     |
| DELETE | `/api/endpoints/{id}/logs`               | Clear all logs |
| POST   | `/api/endpoints/{id}/logs/mark-read`     | Mark all read  |
| POST   | `/api/endpoints/{id}/logs/{logId}/retry` | Retry webhook  |

### Webhook Receiver

| Method | Endpoint          | Description     |
| ------ | ----------------- | --------------- |
| ANY    | `/webhook/{uuid}` | Receive webhook |

### Dashboard

| Method | Endpoint         | Description     |
| ------ | ---------------- | --------------- |
| GET    | `/api/dashboard` | Dashboard stats |

## Author

**Sajedul Islam Fahim**
GitHub: [@Sajedul-Islam-Fahim](https://github.com/Sajedul-Islam-Fahim)
