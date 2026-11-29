using Guardian.App.Common.Utilities;
using Guardian.App.Entities.Models;
namespace Guardian.App.Manager.Interfaces
{
    public interface IAuthRepository
    {
        User? GetUserByEmail(string userEmail);
        bool UpdatePasscode(string userEmail, string passCode, DateTime ExpiresAt);
        bool MarkPasscodeUsed(string userEmail);
        Proc_CommonHelperResponse? CreateUser(string email, string passCode, DateTime expiresAt,  int role);
        bool UpdateUsername(int userID, string userName);
    }
}
