using Guardian.App.Common.Utilities;
using Guardian.App.Entities.Models;
using Guardian.App.Manager.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace Guardian.App.API.Controllers
{
    [ApiController]
    [EnableRateLimiting("AuthRateLimit")]
    [Route("api/[controller]/[action]")]
    public class AuthController : ControllerBase
    {
        private readonly IConfiguration _configuration;
        private readonly IAuthRepository _authRepository;
        private readonly IEmailService _emailService;
        private readonly ISecurityRepository _securityRepository;
        public AuthController(IConfiguration configuration,IAuthRepository authRepository,IEmailService emailService, ISecurityRepository securityRepository)
        {
            _configuration = configuration;
            _authRepository = authRepository;
            _emailService = emailService;
            _securityRepository = securityRepository;
        }

        [HttpPost]
        public IActionResult Login(PasscodeRequest loginRequest)
        {
            var user = _authRepository.GetUserByEmail(loginRequest.Email);
            if (user == null)
            {
                _securityRepository.AddAuditLog(null, "Login Failed", "Users", null, "Failed",null, JsonSerializer.Serialize(new
                {
                    Email= loginRequest.Email,
                    Reason="User not found"
                }));
                return Unauthorized();
            }

            return SendPasscode(user, "Passcode Sent");
        }

        [HttpPost]
        public IActionResult VerifyPasscode(PasscodeRequest request)
        {
            var user = _authRepository.GetUserByEmail(request.Email);
            if (user == null)
            {
                _securityRepository.AddAuditLog(null, "Login Failed", "Users", null, "Failed", null, JsonSerializer.Serialize(new
                {
                    Email = request.Email,
                    Reason = "User not found"
                }));

                return Unauthorized();
            }
            //if (user.Role == 2)
            //{

                if (user.IsUsed)
                {
                    _securityRepository.AddAuditLog(user.UserID, "Login Failed", "Users", user.UserID, "Failed", null, JsonSerializer.Serialize(new
                    {
                        Email = request.Email,
                        Reason = "Passcode already used"
                    }));
                    return BadRequest();
                }

                if (user.ExpiresAt < DateTime.UtcNow)
                {
                    _securityRepository.AddAuditLog(user.UserID, "Login Failed", "Users", user.UserID, "Failed", null, JsonSerializer.Serialize(new
                    {
                        Email = request.Email,
                        Reason = "Passcode expired"
                    }));
                    return Unauthorized();
                }

                if (user.PassCode != request.PassCode)
                {
                    _securityRepository.AddAuditLog(user.UserID, "Login Failed", "Users", user.UserID, "Failed", null, JsonSerializer.Serialize(new
                    {
                        Email = request.Email,
                        Reason = "Invalid passcode"
                    }));
                    return Unauthorized();
                }

                _authRepository.MarkPasscodeUsed(user.Email);
                _securityRepository.AddAuditLog(user.UserID, "Login Success", "Users", user.UserID, user?.Email,null, JsonSerializer.Serialize(new
                {
                    Email = request.Email
                }));
            //}
            var token = GenerateJwtToken(user.UserID, user.Email,user.UserName, ((UserRole)user.Role).ToString());

            return Ok(new
            {
                Token = token
            }); 
        }

        [HttpPost]
        public IActionResult ResendPasscode(PasscodeRequest request)
        {
            var user = _authRepository.GetUserByEmail(request.Email);
            if (user == null)
            {
                _securityRepository.AddAuditLog(null, "Passcode Resend Failed", "Users", null, "Failed", null, JsonSerializer.Serialize(new
                {
                    Email = request.Email,
                    Reason = "User not found"
                }));
                return Unauthorized();
            }

            //ADMIN
            if (user.Role == 1)
            {
                return Ok();
            }

            return SendPasscode(user, "Passcode Resend");
        }

        [HttpPost]
        public IActionResult SignUp(PasscodeRequest request)
        {
            if(request != null)
            {
                DateTime expiryTime = DateTime.UtcNow.AddMinutes(2);
                string passCode = GeneratePassCode();

                _emailService.SendPassCodeByEmail(request.Email, passCode);
                var result = _authRepository.CreateUser(request.Email, passCode, expiryTime, 2);

                if (result!= null)
                {
                    return Ok(new
                    {
                        expiresAt = expiryTime.ToString("o")
                    });
                }
                
            }
            return BadRequest();

        }

        [HttpPut]
        public IActionResult UpdateUsername(string email, string username)
        {
            if (email != null && username != null)
            {
                var user = _authRepository.GetUserByEmail(email);
                bool isUsernameUpdated = _authRepository.UpdateUsername(user.UserID, username);

                if (isUsernameUpdated)
                {
                    _securityRepository.AddAuditLog(user.UserID, "User Invited", "Users", user.UserID, user?.Email,null, JsonSerializer.Serialize(new
                    {
                        Email = user.Email
                    }));

                    var token = GenerateJwtToken(user.UserID, email,username, ((UserRole)user.Role).ToString());

                    return Ok(new
                    {
                        Token = token
                    });
                }
            }

            return BadRequest();
        }

        [Authorize]
        [HttpPost]
        public IActionResult Logout()
        {
            //Store Jwt token while loggedIn
            //localStorage.setItem("token", token);
            //Delete Jwt token while loggedOut
            //localStorage.removeItem("token");
            int userId = Convert.ToInt32(User.FindFirst("UserID")?.Value);
            var jti = User.FindFirst(JwtRegisteredClaimNames.Jti)?.Value;
            var expiry = User.FindFirst(JwtRegisteredClaimNames.Exp)?.Value;

            if (string.IsNullOrEmpty(jti) || string.IsNullOrEmpty(expiry))
            {
                return Unauthorized();
            }

            var expiresAt = DateTimeOffset.FromUnixTimeSeconds(long.Parse(expiry)).UtcDateTime;

            _securityRepository.RevokeToken(jti, userId, expiresAt);
            _securityRepository.AddAuditLog(userId, "Logout", "Users", userId, User.FindFirst("email")?.Value, null, null);
            return Ok("Logged out successfully");
        }

        private IActionResult SendPasscode(User user,string auditAction)
        {
            DateTime expiryTime = DateTime.UtcNow.AddMinutes(2);

            string passCode = GeneratePassCode();

            bool isPasscodeUpdated = _authRepository.UpdatePasscode(user.Email, passCode,expiryTime);

            if (!isPasscodeUpdated)
            {
                _securityRepository.AddAuditLog(user.UserID,auditAction + " Failed", "Users",user.UserID, "Failed", null,JsonSerializer.Serialize(new
                {
                    Email = user.Email
                }));

                return BadRequest();
            }

            _emailService.SendPassCodeByEmail(user.Email, passCode);

            _securityRepository.AddAuditLog(user.UserID, auditAction, "Users", user.UserID,user.Email, null, JsonSerializer.Serialize(new
            {
                Email = user.Email,
                PasscodeExpiry = expiryTime
            }));

            return Ok(new
            {
                expiresAt = expiryTime.ToString("o")
            });
        }
       
        private static string GeneratePassCode()
        {
            // 6 random alphanumeric characters
            string passCode = RandomNumberGenerator.GetString(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], 6);
            return passCode;
        }

        private string GenerateJwtToken(int userId, string email,string userName, string role)
        {
            var claims = new[]
            {
                new Claim("UserID", userId.ToString()),
                new Claim("username",userName),
                new Claim("email",email),
                new Claim("role", role),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(3),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
