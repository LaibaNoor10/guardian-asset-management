using Guardian.App.Common.Utilities;
using Guardian.App.Database.Data;
using Guardian.App.Entities.Models;
using Guardian.App.Manager.Interfaces;

namespace Guardian.App.Manager.Repositories
{
    public class AuthRepository : BaseRepository ,IAuthRepository
    {
        public AuthRepository(DapperContext context):base(context)
        {

        }
        public User? GetUserByEmail(string userEmail)
        {
            return QueryFirstOrDefault<User>("Proc_GetUserByEmail", new { Email = userEmail });
        }
        public bool UpdatePasscode(string userEmail, string passCode, DateTime expiresAt)
        {
            return ExecuteScalar<bool>("Proc_UpdatePasscode",
                new { Email = userEmail, Passcode = passCode, ExpiresAt = expiresAt });
        }

        public bool MarkPasscodeUsed(string userEmail)
        {
            return ExecuteScalar<bool>("Proc_MarkPasscodeUsed", new { Email = userEmail });
        }

        public Proc_CommonHelperResponse? CreateUser(string email, string passCode, DateTime expiresAt,int role)
        {
            return QueryFirstOrDefault<Proc_CommonHelperResponse>("Proc_CreateUser", new 
            {
                Email = email,
                PassCode = passCode,
                ExpiresAt = expiresAt,
                Role = role
            });
        }

        public bool UpdateUsername(int userID, string userName)
        {
            return ExecuteScalar<bool>("Proc_UpdateUsername", new 
            {
                UserID = userID,
                UserName = userName
            });
        }
    }
}
