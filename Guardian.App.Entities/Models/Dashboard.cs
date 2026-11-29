namespace Guardian.App.Entities.Models
{
    public class Proc_Dashboard
    {
        //Dashboard Stats
        public int TotalAssets { get; set; }
        public decimal TotalAssetsChange { get; set; }
        public int TotalNewAssets { get; set; }
        public int Active { get; set; }
        public int UnderRepair { get; set; }
        public int Decommissioned { get; set; }
        public int CurrentMonthDecommissioned { get; set; }
        public decimal Billing { get; set; }
        public decimal BillingChange { get; set; }
        public int ActiveAccounts { get; set; }
        public decimal AccountsAdded { get; set; }

        // Inventory Activity
        public List<AssetsGrowth> AssetsGrowth { get; set; } = new();

        //Recent Activities
        public List<RecentActivity> RecentActivities { get; set; } = new();

    }

    public class AssetsGrowth
    {
        public string Month { get; set; } = string.Empty;
        public int Value { get; set; }
        public int Cumulative { get; set; }
        public int NewAsset { get; set; }
        public int Active { get; set; }
        public int UnderRepair { get; set; }
        public int Decommissioned { get; set; }
    }

    public class RecentActivity
    {
        public int AuditLogID { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Detail { get; set; } = string.Empty;
        public DateTime CreatedDate { get; set; }
    }
    public class Proc_Dashboard1
    {
        public int TotalRecords { get; set; }
        public int Active { get; set; }
        public int UnderRepair { get; set; }
        public int Decommisioned { get; set; }
        public int NewAsset { get; set; }
        public int Repaired { get; set; }
        public int Returned { get; set; }

    }

}
