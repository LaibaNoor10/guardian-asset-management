using Guardian.App.Entities.Models;
using Guardian.App.Manager.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Guardian.App.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]/[action]")]
    public class DashboardController : ControllerBase
    {
        private readonly IDashboardRepository _homeRepository;
        private readonly IAuthRepository _authRepository;
        private readonly ISecurityRepository _securityRepository;
        private int UserId
        {
            get
            {
                return Convert.ToInt32(User.FindFirst("UserID")?.Value);
            }
        }
        public DashboardController(IDashboardRepository homeRepository, IAuthRepository authRepository,ISecurityRepository securityRepository)
        {
            _homeRepository = homeRepository;
            _authRepository = authRepository;
            _securityRepository = securityRepository;
        }

        [HttpGet]
        public IActionResult Dashboard()
        {
            Proc_Dashboard? result = _homeRepository.Dashboard(UserId);
            return Ok(result);
        }
        
    }
}
