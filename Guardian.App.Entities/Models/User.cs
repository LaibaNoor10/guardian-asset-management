namespace Guardian.App.Entities.Models
{
    public class User
    {
        public int UserID { get; set; }
        public string? UserName { get; set; }
        public string? Email { get; set; }
        public string? PassCode { get; set; }
        public int Role { get; set; }
        public bool IsUsed { get; set; }
        public DateTime ExpiresAt { get; set; }
    }
    public class PasscodeRequest
    {
        public string? Email { get; set; }
        public string? PassCode { get; set; }
    }
}
