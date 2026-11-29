namespace Guardian.App.Common.Utilities
{
	public class Proc_CommonHelperResponse
	{
		public bool IsSuccess { get; set; }
		public string? Message {  get; set; }
	
	}
	
	public class Proc_AuditLog
	{
		public int UserID { get; set; }
		public string? ActionType { get; set; }
		public string? EntityName { get; set; }
		public int EntityID { get; set; }
		public string? BeforeData { get; set; }
		public string? AfterData { get; set; }
		public DateTime CreatedDate { get; set; }

    }

}
