using Guardian.App.Database.Data;
using Guardian.App.Manager.Interfaces;

namespace Guardian.App.Manager.Repositories
{
    public class SecurityRepository: BaseRepository,ISecurityRepository
    {
        public SecurityRepository(DapperContext context) : base(context)
        {

        }
        public void AddAuditLog(int? userId, string actionType, string entityName, int? entityID, string? detail, string? beforeData, string? afterData)
        {
            Execute("Proc_AuditLog", new 
            { 
                UserID = userId,
                ActionType = actionType,
                EntityName = entityName,
                EntityID = entityID,
                Detail = detail,
                BeforeData = beforeData,
                AfterData = afterData
            });
        }
        public void RevokeToken(string jti, int userId, DateTime expiresAt)
        {
            Execute("Proc_RevokeToken", new
            {
                Jti = jti,
                UserID = userId,
                ExpiresAt = expiresAt
            });
        }
        public bool IsTokenRevoked(string jti)
        {
            return QueryFirstOrDefault<bool>("Proc_IsTokenRevoked", new
            {
                Jti = jti
            });
        }
    }
}
