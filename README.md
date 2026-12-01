# Guardian

Guardian is a full-stack asset-management application for tracking assets throughout their lifecycle, monitoring billing and invoices, viewing operational dashboards, and generating reports.

> All sample data in this repository (companies, fleets, vehicles, contacts) is synthetic and created for demonstration only.
>
> Every new account is assigned the Admin role so all pages can be explored. Role-based UI restrictions are not enabled in this version.
>
> Guardian is an independent portfolio project. It is not affiliated with, endorsed by, or connected to any company or product of the same name.

## Features

- **Authentication & Security**
  - Passwordless login with a one-time passcode sent by email
  - JWT authentication with Admin role support
  - Token revocation and logout
  - Audit logging of security and asset events

- **Asset Management**
  - Asset creation through CSV bulk import, editing, and soft deletion
  - Asset lifecycle tracking
  - Asset transaction history and audit logs

- **Billing & Invoicing**
  - Contract-based recurring billing
  - Bulk invoice generation
  - PDF invoice generation
  - Bulk invoice email delivery

- **Dashboard & Reporting**
  - Operational dashboard with monthly summaries
  - Asset activity monitoring
  - Filterable operational and financial reports
  - PDF and CSV exports

## Screenshots

### Authentication

![Login](docs/screenshots/login.png)
![Login passcode](docs/screenshots/login-passcode.png)

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Asset Management

![Asset upload](docs/screenshots/asset-upload.png)
![Asset management](docs/screenshots/asset-management.png)
![Asset timeline](docs/screenshots/asset-timeline.png)

### Billing & Invoices

![Billing](docs/screenshots/billing.png)
![Generate bulk invoices](docs/screenshots/generate-invoices.png)
![Send invoices](docs/screenshots/send-invoices.png)
![Invoice details](docs/screenshots/invoice-details.png)

### Reports

![Reports](docs/screenshots/reports.png)
![Reports PDF export](docs/screenshots/reports-export-pdf.png)

## Technology Stack

### Frontend

- React 19
- Vite 7
- React Router 7
- Axios
- PDFMake
- Day.js
- jwt-decode

### Backend

- ASP.NET Core 8 Web API
- Dapper with Microsoft.Data.SqlClient
- Microsoft SQL Server / SQL Server Express
- JWT bearer authentication
- QuestPDF
- Swagger/OpenAPI (Swashbuckle)

## Architecture

The editable Mermaid diagrams, request flow, project dependencies, and security boundaries are documented in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Project Structure

```text
Guardian/
|-- Guardian.App.API/          ASP.NET Core API and controllers
|-- Guardian.App.Manager/      Business logic and repository implementations
|-- Guardian.App.Database/     Dapper data access and SQL scripts (Scripts/)
|-- Guardian.App.Entities/     Models and shared entity types
|-- Guardian.App.Common/       Common configuration and utility types
|-- Guardian.App.UI/           React/Vite frontend
|-- docs/                      Architecture documentation and README screenshots
`-- Guardian.sln
```

## Prerequisites

- Windows 10/11 (the examples below use PowerShell and SQL Server Windows authentication)
- .NET 8 SDK (minimum; the project was tested with .NET 8)
- Node.js 20.19 or later
- npm
- SQL Server or SQL Server Express
- SQL Server Management Studio (SSMS), optional but recommended
- A Gmail (or other SMTP) account with an app password. Login and sign-up send a one-time passcode by email, so email settings are required to use the app.

The SMTP account is the only external service required for login and sign-up.

## Database Setup

All SQL scripts are in `Guardian.App.Database/Scripts/`.

1. In SSMS, create a database named `Guardian`.
2. Open a new query window and make sure `Guardian` is the selected database (the scripts do not contain a `USE` statement).
3. Run `GuardianSchema.sql` to create the tables.
4. Run `GuardianSP.sql` to create the stored procedures.

Run the schema script before the stored procedures script.

### Optional: sample data

- `guardian_synthetic_dummy_data_120_records.csv` is a sample file for testing the CSV import on the **Add Assets** page.

## Configuration

### API

The real configuration files are git-ignored. Copy the example file and fill in your values:

```powershell
Copy-Item .\Guardian.App.API\appsettings.example.json .\Guardian.App.API\appsettings.Development.json
```

Then edit `Guardian.App.API/appsettings.Development.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER_NAME;Database=Guardian;Trusted_Connection=True;TrustServerCertificate=True;"
  },
  "Jwt": {
    "Key": "YOUR_LOCAL_DEVELOPMENT_JWT_KEY",
    "Issuer": "GuardianAPI",
    "Audience": "GuardianClient"
  },
  "EmailSettings": {
    "SmtpServer": "smtp.gmail.com",
    "SmtpPort": "587",
    "SenderEmail": "YOUR_EMAIL_ADDRESS",
    "SenderPassword": "YOUR_APP_PASSWORD"
  },
  "Storage": {
    "UploadPath": "UploadedFiles"
  }
}
```

- **Connection string:** for SQL Server Express, use a server name such as `.\\SQLEXPRESS` (the backslash must be doubled inside JSON), depending on your instance name.
- **Jwt:Key:** use a long, random value (at least 32 characters).
- **Email:** use an SMTP app password, not your normal account password.
- **Storage:UploadPath (optional):** where uploaded CSV files are saved. A relative path is resolved from the API project folder; an absolute path is used as-is. Defaults to `UploadedFiles`, which is created automatically and is git-ignored.

Do not commit real JWT keys, email passwords, SMTP credentials, or database passwords. Use environment variables or .NET user-secrets for local and production secrets.

### Frontend

Copy the example environment file:

```powershell
Copy-Item .\Guardian.App.UI\.env.example .\Guardian.App.UI\.env
```

It contains the API base URL used by `Guardian.App.UI/src/services/api.js`:

```text
VITE_API_BASE_URL=http://localhost:5031/api
```

## Running the Application

Open a terminal in the repository root.

### 1. Start the API

```powershell
dotnet restore
dotnet run --project .\Guardian.App.API\Guardian.App.API.csproj
```

The development API starts at `http://localhost:5031`. Swagger is available at:

```text
http://localhost:5031/swagger
```

### 2. Start the React UI

Open another terminal:

```powershell
cd .\Guardian.App.UI
npm install
npm run dev
```

The Vite UI starts at `http://localhost:5173`.

The API CORS policy allows the default Vite origin (`http://localhost:5173`).

### 3. Sign in

Open `http://localhost:5173`, choose **Sign up**, and enter your email address. Guardian emails you a one-time passcode; enter it to finish. Log in the same way afterwards.

## Available UI Routes

| Route                           | Description          |
| ------------------------------- | -------------------- |
| `/`                             | Authentication       |
| `/dashboard`                    | Dashboard overview   |
| `/assets`                       | Asset inventory      |
| `/assets/:assetId/:assetNumber` | Asset timeline       |
| `/add-assets`                   | CSV asset upload     |
| `/billing`                      | Billing and invoices |
| `/reports`                      | Reports and exports  |

## API Areas

The API exposes four controllers: authentication, assets, billing, and dashboards. Authentication also includes logout and token revocation. Controller routes follow the pattern:

```text
api/{Controller}/{Action}
```

Examples include `api/Auth/Login`, `api/Asset/GetAssets`, and `api/Dashboard/Dashboard`.

## Build and Validation

Build the complete backend solution:

```powershell
dotnet build .\Guardian.sln
```

Build the frontend:

```powershell
cd .\Guardian.App.UI
npm run lint
npm run build
```

Preview a frontend production build:

```powershell
npm run preview
```

## Troubleshooting

- **API cannot connect to SQL Server:** Verify the server/instance name, database name, Windows authentication access, and `DefaultConnection`.
- **API fails at startup with "JWT Key is missing":** Set `Jwt:Key` in `appsettings.Development.json`.
- **No passcode email arrives / cannot log in:** Check the `EmailSettings` values and use an app password. Login and sign-up both depend on email delivery.
- **UI cannot reach the API:** Confirm the API is running on port `5031` and that `VITE_API_BASE_URL` in `Guardian.App.UI/.env` matches. Restart `npm run dev` after editing `.env`.
- **CORS errors:** Confirm the UI is running on `http://localhost:5173`.
- **Stored procedure errors:** Run the schema script before the stored procedures script, and make sure both ran against the `Guardian` database.

## License

Copyright (c) 2026 Laiba Noor Chaudhary. All rights reserved.

This repository is published for portfolio and review purposes. See [LICENSE](LICENSE) for details. To request permission to use any part of it, contact me via my GitHub profile.
