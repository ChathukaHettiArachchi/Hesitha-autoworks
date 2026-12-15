# Hesitha Auto Works – Vehicle Maintenance Management System

A clean, responsive garage management web application for **Hesitha Auto Works** built with **HTML5, JavaScript, Tailwind CSS**, **ASP.NET Core Web API (.NET 9 / C#)**, **Dapper + Microsoft.Data.SqlClient**, **JWT Authentication**, and **Microsoft SQL Server**.

---

## 1. Project Structure

```text
Hesitha autoworks/
├── database/
│   └── DatabaseSetup.sql                    # Standalone SSMS script (DB, tables, indexes, seed user)
├── backend/
│   └── HesithaAutoWorks.Api/
│       ├── Configuration/
│       │   └── JwtSettings.cs
│       ├── Controllers/
│       │   ├── AuthController.cs            # POST /api/auth/login
│       │   └── MaintenanceController.cs     # GET/POST /api/maintenance endpoints
│       ├── Data/
│       │   ├── IDbConnectionFactory.cs
│       │   └── SqlConnectionFactory.cs      # Centralized SqlConnection factory
│       ├── DTOs/
│       │   ├── AuthDtos.cs
│       │   └── MaintenanceDtos.cs
│       ├── Middleware/
│       │   └── GlobalExceptionMiddleware.cs
│       ├── Models/
│       │   ├── User.cs
│       │   └── VehicleMaintenance.cs
│       ├── Repositories/
│       │   ├── IUserRepository.cs
│       │   ├── UserRepository.cs
│       │   ├── IMaintenanceRepository.cs
│       │   └── MaintenanceRepository.cs
│       ├── Security/
│       │   ├── IPasswordHasher.cs
│       │   ├── Pbkdf2PasswordHasher.cs
│       │   ├── IJwtTokenService.cs
│       │   └── JwtTokenService.cs
│       ├── appsettings.json
│       ├── appsettings.Development.json
│       └── Program.cs
├── frontend/
│   ├── js/
│   │   ├── config.js
│   │   ├── auth.js
│   │   └── app.js
│   ├── index.html                           # Main dashboard (Records + Add Record + Detail Modal)
│   └── login.html                           # JWT Login page
└── README.md
```

---

## 2. Manual SQL Server Setup (SSMS)

This application **does not** create or migrate the database on startup. Run `database/DatabaseSetup.sql` manually in **Microsoft SQL Server Management Studio (SSMS)**:

1. Open **SSMS** and connect to your SQL Server instance (e.g., `localhost`, `.\SQLEXPRESS`, or your named server).
2. Open `database/DatabaseSetup.sql`.
3. Execute the script section by section (or all at once):
   - **Section 1 – Create Database**: Creates `HesithaAutoWorksDB` if it does not already exist and switches context (`USE [HesithaAutoWorksDB]`).
   - **Section 2 – Create Tables, Constraints, and Indexes**:
     - `dbo.Users` (`Id`, `Username` unique, `PasswordHash`, `CreatedAt`)
     - `dbo.VehicleMaintenance` (`Id`, `VehicleNumber`, persisted computed `NormalizedVehicleNumber`, `CustomerName`, `MaintenanceDate`, `MaintenanceDescription`, `CreatedAt`, `UpdatedAt`)
     - Nonclustered indexes for descending date sorting, normalized vehicle number lookup, and customer name search.
   - **Section 3 – Seed Default User**: Inserts a default `admin` account (`admin` / `Admin@123`) using a PBKDF2-SHA256 password hash. **Change or replace this account before production use.**

---

## 3. Configuring the Database Connection & JWT Secrets

### Centralized Configuration (`appsettings.json`)

The connection string lives in `backend/HesithaAutoWorks.Api/appsettings.json` under `ConnectionStrings:DefaultConnection` and is read exclusively by `SqlConnectionFactory`.

#### Option A: Windows Authentication (Local SQL Server)
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=localhost\\SQLEXPRESS;Database=HesithaAutoWorksDB;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

#### Option B: SQL Server Authentication
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=YOUR_SERVER;Database=HesithaAutoWorksDB;User Id=YOUR_SQL_USER;Password=YOUR_SQL_PASSWORD;TrustServerCertificate=True;"
}
```

### Keeping Secrets Out of Source Control

Never commit real SQL passwords or production JWT keys to `appsettings.json`.

#### Local Development (.NET User Secrets)
```powershell
cd backend/HesithaAutoWorks.Api
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=localhost\SQLEXPRESS;Database=HesithaAutoWorksDB;Trusted_Connection=True;TrustServerCertificate=True;"
dotnet user-secrets set "Jwt:Key" "YOUR_LOCAL_32_PLUS_CHARACTER_SECRET_KEY"
```

#### Production Deployment (Environment Variables)
Set environment variables on your host/IIS/Docker/Azure App Service (`__` maps nested JSON keys):
- `ConnectionStrings__DefaultConnection="Server=PROD_SERVER;Database=HesithaAutoWorksDB;User Id=app_user;Password=STRONG_PASSWORD;Encrypt=True;TrustServerCertificate=False;"`
- `Jwt__Key="YOUR_STRONG_RANDOM_32_PLUS_CHAR_PRODUCTION_SECRET"`
- `ASPNETCORE_ENVIRONMENT="Production"`

---

## 4. Running Locally

1. Ensure `database/DatabaseSetup.sql` has been executed in SSMS.
2. Update `backend/HesithaAutoWorks.Api/appsettings.Development.json` (or User Secrets) with your local SQL Server instance name.
3. Run the backend (which also serves `frontend/` at the root URL):
   ```powershell
   dotnet run --project backend/HesithaAutoWorks.Api/HesithaAutoWorks.Api.csproj --urls http://localhost:5000
   ```
4. Open `http://localhost:5000/login.html` in your browser and sign in with:
   - **Username:** `admin`
   - **Password:** `Admin@123`

*(If you prefer serving `frontend/` separately on port `5500` with VS Code Live Server, `frontend/js/config.js` automatically targets `http://localhost:5000` and CORS is already configured.)*
