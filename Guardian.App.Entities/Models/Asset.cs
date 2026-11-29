namespace Guardian.App.Entities.Models
{
    public class Asset
    {
        public int AssetId { get; set; }
        public string AssetName { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public DateTime CreatedDate { get; set; }
    }

    public class Proc_AssetsModel
    {
        public string? Account { get; set; }
        public string? Fleet { get; set; }
        public string? Vehicle { get; set; }
        public string? Class { get; set; }
        public string? Type { get; set; }
        public string? Group { get; set; }
        public string? Monitored { get; set; }
        public string? Vehicle_Contact { get; set; }
        public string? Device_State { get; set; }
    }


    public class Proc_AssetUploadReadSummary
    {
        public int UserID { get; set; }
        public int TotalRecords { get; set; }
        public int Active { get; set; }
        public int UnderRepair { get; set; }
        public int Decommisioned { get; set; }
    }
    public class Proc_GetAssets
    {
        public int UserID { get; set; }
        public int AssetID { get; set; }
        public string? AssetNumber { get; set; }
        public string? Account { get; set; }
        public string? Fleet { get; set; }
        public string? Vehicle { get; set; }
        public string? Class { get; set; }
        public string? Type { get; set; }
        public string? Group { get; set; }
        public string? Monitored { get; set; }
        public string? Vehicle_Registration { get; set; }
        public string? Vehicle_Contact { get; set; }
        public string? Serial_Number { get; set; }
        public string? Software_Version { get; set; }
        public string? Device_State { get; set; }
        public DateTime Device_Registration { get; set; }
        public DateTime Fleet_Allocation { get; set; }
        public DateTime Vehicle_Installation { get; set; }
        public string? Device_Contact { get; set; }
        public DateTime Config_Update { get; set; }
        public string? IMEI { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime CreatedDate { get; set; }
        public string? LastUpdatedBy { get; set; }
        public DateTime LastUpdatedDate { get; set; }
        public bool IsBilling { get; set; }
        public DateTime BillingStartDate { get; set; }
        public DateTime BillingEndDate { get; set; }
        public decimal Fee { get; set; }
        public int RentalTermMonths { get; set; }
        public int TotalCount { get; set; }

    }

    public class Proc_GetAssetsAllData
    {
        public int AssetID { get; set; }
        public string? UploadSessionId { get; set; }
        public string? AssetNumber { get; set; }
        public int AssetStatus { get; set; }
        public string? Account { get; set; }
        public string? Fleet { get; set; }
        public string? Vehicle { get; set; }
        public string? Class { get; set; }
        public string? Type { get; set; }
        public string? Group { get; set; }
        public string? Monitored { get; set; }
        public bool IsMonitored { get; set; }
        public bool IsDecommissioned { get; set; }
        public DateTime DecommissionedDate { get; set; }
        public bool IsUnderRepair { get; set; }
        public DateTime UnderRepairDate { get; set; }
        public string? Vehicle_Registration { get; set; }
        public string? Vehicle_Contact { get; set; }
        public string? Serial_Number { get; set; }
        public string? Software_Version { get; set; }
        public string? Device_State { get; set; }
        public DateTime Device_Registration { get; set; }
        public DateTime Fleet_Allocation { get; set; }
        public DateTime Vehicle_Installation { get; set; }
        public string? Device_Contact { get; set; }
        public DateTime Config_Update { get; set; }
        public string? IMEI { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime CreatedDate { get; set; }
        public string? LastUpdatedBy { get; set; }
        public DateTime LastUpdatedDate { get; set; }
    }

    public class Proc_GetAssetEventDeatils
    {
        public string? EventName { get; set; }
        public string? EventDetails { get; set; }
        public DateTime? EventTimestamp { get; set; }
    }

}