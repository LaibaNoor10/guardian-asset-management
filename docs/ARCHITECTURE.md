# Guardian Architecture

Guardian is a full-stack application organized as a React/Vite frontend and a layered ASP.NET Core backend.

## System overview

```mermaid
%%{init: {'theme':'base','themeVariables': {'primaryColor':'#397de8','primaryTextColor':'#101a35','primaryBorderColor':'#397de8','lineColor':'#397de8','secondaryColor':'#f1f3f6','tertiaryColor':'#07102f','background':'#040a22','mainBkg':'#f1f3f6','textColor':'#101a35','clusterBkg':'#07102f','clusterBorder':'#397de8','fontFamily':'Roboto, Segoe UI, Arial'}}}%%
flowchart TB
    subgraph client[React 19 + Vite UI]
        routes[Protected routes]
        pages[Auth, Dashboard, Assets, Billing, Reports]
        services[Axios API services]
        exports[PDFMake and CSV exports]
    end

    subgraph backend[".NET backend - API, Manager, and Database projects"]
        middleware[CORS, AuthController rate limit, authentication, authorization]
        controllers[Auth, Asset, Billing, Dashboard controllers]
        repositories[Repository implementations]
        dapper[Dapper context]
        emailService[Email service]
        pdfService[PDF service]
    end

    subgraph data[Data and external systems]
        sql[(SQL Server<br/>tables and stored procedures)]
        smtp[SMTP server]
        files[CSV uploads and generated PDFs]
    end

    routes --> pages
    pages --> services
    pages --> exports
    services -->|HTTPS, REST, Bearer JWT| middleware
    middleware --> controllers
    controllers --> repositories
    controllers --> emailService
    controllers --> pdfService
    repositories --> dapper
    dapper --> sql
    emailService --> smtp
    pdfService --> files
    controllers --> files
```

## Request flow

1. React Router renders public authentication routes or checks the JWT stored in browser `localStorage` for protected routes.
2. Axios attaches the JWT to API requests and sends them to the ASP.NET Core API.
3. Middleware applies CORS, bearer authentication, role authorization, and token revocation checks. The fixed-window rate limiter applies only to `AuthController` endpoints.
4. Controllers validate requests and coordinate repository or integration services.
5. Repositories execute SQL Server stored procedures through Dapper and return entity models.
6. Email and PDF services send passcodes/invoices and persist or download generated files.

## Backend project dependencies

```mermaid
%%{init: {'theme':'base','themeVariables': {'primaryColor':'#397de8','primaryTextColor':'#101a35','primaryBorderColor':'#397de8','lineColor':'#397de8','secondaryColor':'#f1f3f6','tertiaryColor':'#07102f','background':'#040a22','mainBkg':'#f1f3f6','clusterBkg':'#07102f','clusterBorder':'#397de8','fontFamily':'Roboto, Segoe UI, Arial'}}}%%
flowchart LR
    api[Guardian.App.API]
    manager[Guardian.App.Manager]
    database[Guardian.App.Database]
    entities[Guardian.App.Entities]
    common[Guardian.App.Common]

    api --> manager
    api --> database
    api -.-> entities
    api --> common
    manager --> database
    manager --> entities
    manager --> common
```

- **Guardian.App.API**: HTTP controllers, middleware configuration, dependency injection, Swagger, JWT setup, and application startup. Entities access is transitive through `Guardian.App.Manager`.
- **Guardian.App.Manager**: repository interfaces and implementations plus email and PDF integrations.
- **Guardian.App.Database**: SQL Server connection/Dapper context and database schema/stored procedure scripts.
- **Guardian.App.Entities**: request, response, and domain models shared across the backend.
- **Guardian.App.Common**: constants and common utility helpers.

## Key runtime components

| Component                    | Responsibility                                                                                             |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------- |
| React pages and route guards | Authentication and protected application navigation                                                        |
| Axios services               | REST communication and automatic Bearer JWT headers                                                        |
| ASP.NET Core controllers     | Auth, Asset, Billing, and Dashboard endpoints; logout and token revocation are handled by `AuthController` |
| Dapper repositories          | Stored procedure invocation and SQL Server data access                                                     |
| SQL Server                   | Persistent users, assets, billing, invoices, and audit data                                                |
| Email service                | OTP passcodes and bulk invoice delivery                                                                    |
| PDF service                  | QuestPDF invoice generation                                                                                |
| File storage                 | Uploaded CSV files and generated invoice PDFs                                                              |

## Security boundaries

- Authentication uses a passwordless email OTP flow and JWT bearer tokens with a 3-hour lifetime.
- Protected React routes require a client-side JWT; API endpoints enforce server-side authorization.
- Token revocation is checked during JWT validation.
- Authentication endpoints use a fixed-window rate limiter of 5 requests per minute per IP.
- Token validation fails closed: if the revocation check throws or cannot complete, the request is rejected.
- The API uses CORS allowlisting for the Vite development origin.
