# Client Invoice Manager

A full stack client and invoice management app for freelancers — built by [devbyaaron](https://github.com/devbyaarondev).

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react) ![.NET](https://img.shields.io/badge/.NET-8-512BD4?logo=dotnet) ![SQLite](https://img.shields.io/badge/SQLite-EF%20Core-003B57?logo=sqlite) ![Tailwind](https://img.shields.io/badge/Tailwind-3-38BDF8?logo=tailwindcss)

---

## Features

- **Dashboard** — total billed, paid, outstanding, overdue stats, recent invoices
- **Client Management** — full CRUD for clients with contact info
- **Invoice Management** — create invoices with line items, auto-calculated totals, status tracking
- **Invoice Detail** — view full invoice breakdown, edit inline, add/delete notes and comments
- **Status Filtering** — filter invoices by Draft, Sent, Paid, Overdue

## Tech Stack

**Frontend**
- React 18 + React Router v6
- Vite
- Tailwind CSS
- Fetch API with proxy to backend

**Backend**
- .NET 8 Web API
- Clean Architecture (Domain / Application / Infrastructure / Api layers)
- Entity Framework Core with SQLite
- RESTful endpoints with Swagger UI

## Project Structure

```
client-invoice-manager/
├── frontend/               # React app
│   └── src/
│       ├── components/     # Shared + feature components
│       ├── pages/          # Dashboard, Clients, Invoices, InvoiceDetail
│       ├── services/       # API service layer
│       └── App.jsx
│
└── backend/
    └── src/
        ├── Domain/         # Entities (Client, Invoice, LineItem, InvoiceNote)
        ├── Application/    # DTOs
        ├── Infrastructure/ # EF Core DbContext + Repositories
        └── Api/            # Controllers + Program.cs
```

## Getting Started

### Prerequisites
- Node.js 18+
- .NET 8 SDK

### Backend

```bash
cd backend/src/Api
dotnet restore
dotnet run
# API runs at http://localhost:5000
# Swagger UI at http://localhost:5000/swagger
```

The SQLite database (`invoicemanager.db`) is created automatically on first run.

### Frontend

```bash
cd frontend
npm install
npm run dev
# App runs at http://localhost:5173
```

The Vite dev server proxies `/api` requests to `http://localhost:5000` automatically.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/clients` | List all clients |
| POST | `/api/clients` | Create client |
| PUT | `/api/clients/:id` | Update client |
| DELETE | `/api/clients/:id` | Delete client |
| GET | `/api/invoices` | List all invoices |
| GET | `/api/invoices/dashboard` | Dashboard stats |
| GET | `/api/invoices/:id` | Get invoice detail |
| POST | `/api/invoices` | Create invoice |
| PUT | `/api/invoices/:id` | Update invoice |
| DELETE | `/api/invoices/:id` | Delete invoice |
| POST | `/api/invoices/:id/notes` | Add note |
| DELETE | `/api/invoices/:id/notes/:noteId` | Delete note |

## License

MIT
