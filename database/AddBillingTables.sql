/*
  Run this script in SSMS against your existing HesithaAutoWorksDB database
  to add TotalAmount and the dbo.MaintenanceBillItems table.
*/
USE [HesithaAutoWorksDB];
GO

IF COL_LENGTH(N'dbo.VehicleMaintenance', N'TotalAmount') IS NULL
BEGIN
    ALTER TABLE [dbo].[VehicleMaintenance]
    ADD [TotalAmount] DECIMAL(12, 2) NOT NULL
        CONSTRAINT [DF_VehicleMaintenance_TotalAmount] DEFAULT (0);
END
GO

IF OBJECT_ID(N'dbo.CK_VehicleMaintenance_TotalAmount_NonNegative', N'C') IS NULL
BEGIN
    ALTER TABLE [dbo].[VehicleMaintenance]
    ADD CONSTRAINT [CK_VehicleMaintenance_TotalAmount_NonNegative]
    CHECK ([TotalAmount] >= 0);
END
GO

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
