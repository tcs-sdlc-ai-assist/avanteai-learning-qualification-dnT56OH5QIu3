# Avante.AI — Learning & Qualification Compliance Assistant

Enterprise-grade learning compliance web application with a C# REST API backend and React frontend.

## Tech Stack

- **Backend:** ASP.NET Core 8 (C#, Entity Framework Core, SQLite)
- **Frontend:** React 18 (Vite, JavaScript, Tailwind CSS)
- **Real-Time:** SignalR

## Project Structure

```
├── Backend/    # ASP.NET Core 8 Web API
├── Frontend/   # React 18 SPA (Vite + Tailwind CSS)
└── README.md
```

## Getting Started

### Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/)
- npm 9+

### Backend

```bash
cd Backend
dotnet restore
dotnet run
```

The API will start at `https://localhost:5001` (or `http://localhost:5000`).

### Frontend

```bash
cd Frontend
npm install
npm run dev
```

The development server will start at `http://localhost:5173`.

> **Note:** Create a `.env` file in the `Frontend/` directory with the backend URL:
>
> ```
> VITE_API_URL=http://localhost:5000/api/v1
> ```

## Demo Credentials

| Role          | Email                  | Password     |
| ------------- | ---------------------- | ------------ |
| Administrator | admin@avante.ai        | Admin@123    |
| Manager       | manager@avante.ai      | Manager@123  |
| Learner       | learner@avante.ai      | Learner@123  |

## License

Private and Proprietary. All rights reserved.
