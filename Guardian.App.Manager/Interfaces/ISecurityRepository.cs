using Guardian.App.Common.Utilities;

namespace Guardian.App.Manager.Interfaces
{
    public interface ISecurityRepository
    {
        void AddAuditLog(int? userId,string actionType,string entityName, int? entityID, string? detail,string? beforeData, string? afterData);
        void RevokeToken(string jti, int userId, DateTime expiresAt);

        bool IsTokenRevoked(string jti);
    }
}
