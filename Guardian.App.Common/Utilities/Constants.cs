namespace Guardian.App.Common.Utilities;
public static class FileTypes
{
    public const string png = ".png";
    public const string csv = ".csv";
    public const string xls = ".xls";
    public const string xlsx = ".xlsx";
}

public static class FilePaths
{
    public const string DefaultUploadFolder = "UploadedFiles";
}
public enum UserRole
{
    Admin = 1,
    Customer = 2
}