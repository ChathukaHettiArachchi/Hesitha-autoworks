/*
================================================================================
  Hesitha Auto Works - Vehicle Maintenance Management System
  Database Setup Script for Microsoft SQL Server (SSMS)
================================================================================
  Instructions:
  1. Open SQL Server Management Studio (SSMS) and connect to your SQL Server instance.
  2. Execute Section 1 to create the database (if it does not already exist).
  3. Execute Section 2 to create the Users and VehicleMaintenance tables,
     constraints, and indexes.
  4. Execute Section 3 to seed the default administrator account
     (Username: admin, Password: Admin@123). Change this password in production.
================================================================================
*/

--------------------------------------------------------------------------------
-- SECTION 1: Create Database
--------------------------------------------------------------------------------
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'HesithaAutoWorksDB')
BEGIN
    CREATE DATABASE [HesithaAutoWorksDB];
END
GO

USE [HesithaAutoWorksDB];
GO

--------------------------------------------------------------------------------
-- SECTION 2: Create Tables, Constraints, and Indexes
--------------------------------------------------------------------------------

-- 2.1 Users Table
IF OBJECT_ID(N'dbo.Users', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[Users]
    (
        [Id]           INT            IDENTITY(1,1) NOT NULL,
        [Username]     NVARCHAR(100)  NOT NULL,
        [PasswordHash] NVARCHAR(255)  NOT NULL,
        [CreatedAt]    DATETIME2(7)   NOT NULL CONSTRAINT [DF_Users_CreatedAt] DEFAULT (SYSUTCDATETIME()),

        CONSTRAINT [PK_Users] PRIMARY KEY CLUSTERED ([Id] ASC),
        CONSTRAINT [UQ_Users_Username] UNIQUE NONCLUSTERED ([Username] ASC)
    );
END
GO

-- 2.2 VehicleMaintenance Table
IF OBJECT_ID(N'dbo.VehicleMaintenance', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[VehicleMaintenance]
    (
        [Id]                      INT            IDENTITY(1,1) NOT NULL,
        [VehicleNumber]           NVARCHAR(30)   NOT NULL,
        -- Persisted computed column for consistent searching regardless of spaces/hyphens/case
        [NormalizedVehicleNumber] AS UPPER(REPLACE(REPLACE(LTRIM(RTRIM([VehicleNumber])), N' ', N''), N'-', N'')) PERSISTED,
        [CustomerName]            NVARCHAR(150)  NOT NULL,
        [OdometerReading]         INT            NULL,
        [MaintenanceDate]         DATE           NOT NULL,
        [MaintenanceDescription]  NVARCHAR(MAX)  NOT NULL,
        [TotalAmount]             DECIMAL(12, 2) NOT NULL CONSTRAINT [DF_VehicleMaintenance_TotalAmount] DEFAULT (0),
        [CreatedAt]               DATETIME2(7)   NOT NULL CONSTRAINT [DF_VehicleMaintenance_CreatedAt] DEFAULT (SYSUTCDATETIME()),
        [UpdatedAt]               DATETIME2(7)   NULL,

        CONSTRAINT [PK_VehicleMaintenance] PRIMARY KEY CLUSTERED ([Id] ASC),
        CONSTRAINT [CK_VehicleMaintenance_VehicleNumber_NotEmpty] CHECK (LEN(LTRIM(RTRIM([VehicleNumber]))) > 0),
        CONSTRAINT [CK_VehicleMaintenance_CustomerName_NotEmpty] CHECK (LEN(LTRIM(RTRIM([CustomerName]))) > 0),
        CONSTRAINT [CK_VehicleMaintenance_OdometerReading_NonNegative] CHECK ([OdometerReading] IS NULL OR [OdometerReading] >= 0),
        CONSTRAINT [CK_VehicleMaintenance_TotalAmount_NonNegative] CHECK ([TotalAmount] >= 0),
        CONSTRAINT [CK_VehicleMaintenance_Description_NotEmpty] CHECK (LEN(LTRIM(RTRIM([MaintenanceDescription]))) > 0)
    );
END
GO

-- 2.3 MaintenanceBillItems Table
IF OBJECT_ID(N'dbo.MaintenanceBillItems', N'U') IS NULL
BEGIN
    CREATE TABLE [dbo].[MaintenanceBillItems]
    (
        [Id]            INT             IDENTITY(1,1) NOT NULL,
        [MaintenanceId] INT             NOT NULL,
        [Category]      NVARCHAR(30)    NOT NULL,
        [Description]   NVARCHAR(300)   NOT NULL,
        [Amount]        DECIMAL(12, 2)  NOT NULL,
        [CreatedAt]     DATETIME2(7)    NOT NULL CONSTRAINT [DF_MaintenanceBillItems_CreatedAt] DEFAULT (SYSUTCDATETIME()),

        CONSTRAINT [PK_MaintenanceBillItems] PRIMARY KEY CLUSTERED ([Id] ASC),
        CONSTRAINT [FK_MaintenanceBillItems_VehicleMaintenance]
            FOREIGN KEY ([MaintenanceId]) REFERENCES [dbo].[VehicleMaintenance]([Id]) ON DELETE CASCADE,
        CONSTRAINT [CK_MaintenanceBillItems_Category]
            CHECK ([Category] IN (N'Labour', N'Material', N'ExternalService')),
        CONSTRAINT [CK_MaintenanceBillItems_Description_NotEmpty]
            CHECK (LEN(LTRIM(RTRIM([Description]))) > 0),
        CONSTRAINT [CK_MaintenanceBillItems_Amount_NonNegative]
            CHECK ([Amount] >= 0)
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_MaintenanceBillItems_MaintenanceId' AND object_id = OBJECT_ID(N'dbo.MaintenanceBillItems'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_MaintenanceBillItems_MaintenanceId]
    ON [dbo].[MaintenanceBillItems] ([MaintenanceId] ASC);
END
GO

-- 2.3 Indexes for fast sorting and searching
-- Index for default listing: latest maintenance records first
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_VehicleMaintenance_MaintenanceDate_Desc' AND object_id = OBJECT_ID(N'dbo.VehicleMaintenance'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_VehicleMaintenance_MaintenanceDate_Desc]
    ON [dbo].[VehicleMaintenance] ([MaintenanceDate] DESC, [Id] DESC)
    INCLUDE ([VehicleNumber], [CustomerName], [CreatedAt]);
END
GO

-- Index for normalized vehicle number lookup & history
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_VehicleMaintenance_NormalizedVehicleNumber' AND object_id = OBJECT_ID(N'dbo.VehicleMaintenance'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_VehicleMaintenance_NormalizedVehicleNumber]
    ON [dbo].[VehicleMaintenance] ([NormalizedVehicleNumber] ASC, [MaintenanceDate] DESC, [Id] DESC);
END
GO

-- Index for customer name search
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_VehicleMaintenance_CustomerName' AND object_id = OBJECT_ID(N'dbo.VehicleMaintenance'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_VehicleMaintenance_CustomerName]
    ON [dbo].[VehicleMaintenance] ([CustomerName] ASC, [MaintenanceDate] DESC);
END
GO

--------------------------------------------------------------------------------
-- SECTION 3: Seed Default User (Optional - Recommended for Initial Login)
--------------------------------------------------------------------------------
-- Default credentials:
--   Username: admin
--   Password: Admin@123
-- PasswordHash uses PBKDF2-SHA256 format: PBKDF2$<iterations>$<base64Salt>$<base64Hash>
-- IMPORTANT: Update or remove this default account before deploying to production.
IF NOT EXISTS (SELECT 1 FROM [dbo].[Users] WHERE [Username] = N'admin')
BEGIN
    INSERT INTO [dbo].[Users] ([Username], [PasswordHash])
    VALUES (
        N'admin',
        N'PBKDF2$100000$Cg78MwnsHEeVT5hSmHHetQ==$WAN1OfHgR768Cv7Q1lbb/lJpx7BkcBkQp6KpYiuaJ3I='
    );
END
GO
