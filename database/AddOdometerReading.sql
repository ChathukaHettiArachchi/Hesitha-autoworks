/*
  Run this script in SSMS against your existing HesithaAutoWorksDB database
  to add the OdometerReading column to dbo.VehicleMaintenance.
*/
USE [HesithaAutoWorksDB];
GO

IF COL_LENGTH(N'dbo.VehicleMaintenance', N'OdometerReading') IS NULL
BEGIN
    ALTER TABLE [dbo].[VehicleMaintenance]
    ADD [OdometerReading] INT NULL;
END
GO

IF OBJECT_ID(N'dbo.CK_VehicleMaintenance_OdometerReading_NonNegative', N'C') IS NULL
BEGIN
    ALTER TABLE [dbo].[VehicleMaintenance]
    ADD CONSTRAINT [CK_VehicleMaintenance_OdometerReading_NonNegative]
    CHECK ([OdometerReading] IS NULL OR [OdometerReading] >= 0);
END
GO
