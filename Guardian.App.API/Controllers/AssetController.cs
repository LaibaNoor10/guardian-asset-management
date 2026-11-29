using Microsoft.AspNetCore.Mvc;
using Guardian.App.Manager.Interfaces;
using Guardian.App.Common.Utilities;
using Guardian.App.Entities.Models;
using Microsoft.AspNetCore.Authorization;
using System.Text.Json;

namespace Guardian.App.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]/[action]")]
    public class AssetController : ControllerBase
    {
        private readonly IAssetRepository _assetRepository;
        private readonly IAuthRepository _authRepository;
        private readonly ISecurityRepository _securityRepository;
        private readonly string _uploadPath;
        private int UserId 
        {
            get 
            { 
                return Convert.ToInt32(User.FindFirst("UserID")?.Value); 
            }
        }

        public AssetController(IAssetRepository repository, IAuthRepository authRepository, ISecurityRepository securityRepository, IConfiguration configuration, IWebHostEnvironment env)
        {
            _assetRepository = repository;
            _authRepository = authRepository;
            _securityRepository = securityRepository;
            var configured = configuration["Storage:UploadPath"] ?? FilePaths.DefaultUploadFolder;
            _uploadPath = Path.IsPathRooted(configured) ? configured : Path.Combine(env.ContentRootPath, configured);
        }

        [HttpGet]
        public IActionResult GetAssets(
            int page = 1,
            int pageSize = 10,
            string? search = null,
            string? status = null,
            string? account = null,
            string? fleet = null,
            DateTime? fromDate = null,
            DateTime? toDate = null)
        {

            List<Proc_GetAssets?> assets = _assetRepository.GetAssets(UserId, page, pageSize,search, status);
            assets = assets
                .Where(asset =>
                    asset != null &&
                    (string.IsNullOrWhiteSpace(account) || string.Equals(asset.Account, account, StringComparison.OrdinalIgnoreCase)) &&
                    (string.IsNullOrWhiteSpace(fleet) || string.Equals(asset.Fleet, fleet, StringComparison.OrdinalIgnoreCase)) &&
                    (!fromDate.HasValue || asset.CreatedDate.Date >= fromDate.Value.Date) &&
                    (!toDate.HasValue || asset.CreatedDate.Date <= toDate.Value.Date))
                .ToList();
            return Ok(new
            {
                assets,
                totalCount = assets.FirstOrDefault()?.TotalCount ?? 0
            });
        }

        [HttpGet]
        public IActionResult GetAssetByAssetId(int assetId)
        {
            Proc_GetAssets? result = _assetRepository.GetAssetByAssetID(UserId, assetId);
            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> BulkInsertByAssetUpload(IFormFile file)
        {
            if (file == null || file.Length == 0)
            {
                _securityRepository.AddAuditLog(UserId, "Asset Upload Failed", "Assets", null,"Failed", null, JsonSerializer.Serialize(new
                {
                    Reason = "File not uploaded"
                }));
                return BadRequest("Please upload a file.");
            }

            string extension = Path.GetExtension(file.FileName).ToLower();
            if (extension != FileTypes.csv)
            {
                _securityRepository.AddAuditLog(UserId, "Asset Upload Failed", "Assets", null, "Failed", null, JsonSerializer.Serialize(new
                {
                    Reason = "Invalid file type"
                }));
                return BadRequest("Invalid file type. Only CSV files are allowed.");
            }

            if (!Directory.Exists(_uploadPath))
            {
                Directory.CreateDirectory(_uploadPath);
            }

            Guid uploadSessionId = Guid.NewGuid();

            string fileNameWithoutExtension = Path.GetFileNameWithoutExtension(file.FileName);
            string systemFileName = $"{fileNameWithoutExtension}_{uploadSessionId:N}{extension}";
            string filePath = Path.Combine(_uploadPath, systemFileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var result = _assetRepository.AssetUploadedFileReadSummary(UserId, uploadSessionId.ToString(), file.FileName,systemFileName, DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss"), filePath);
            _securityRepository.AddAuditLog(UserId, "Asset Upload", "Assets", null, $"Total Records: {result?.TotalRecords}", null, JsonSerializer.Serialize(new
            {
                FileName = file.FileName,
                UploadSessionId = uploadSessionId
            }));

            return Ok(new
            {
                Message = result
            });

        }

        [HttpPut]
        public IActionResult UpdateAssetByAssetID(int assetId, [FromBody] Proc_AssetsModel assetModel)
        {
            var existingAsset = _assetRepository.GetAssetByAssetID(UserId, assetId);
            var result = _assetRepository.UpdateAssetByAssetID(UserId, assetId,assetModel);
            
            if (result?.IsSuccess == true)
            {
                return Ok(result.Message);
            }

            else
            {
                _securityRepository.AddAuditLog(UserId, "Asset Update Failed", "Assets", assetId, "Failed",null, JsonSerializer.Serialize(result));
                return BadRequest("Something went wrong.");
            }
        }
        [HttpPut]
        public IActionResult UpdateAssetStatus(int assetId, string status, string notes)
        {
            var existingAsset = _assetRepository.GetAssetByAssetID(UserId, assetId);
            var result = _assetRepository.UpdateAssetStatus(UserId, assetId,status, notes);
            
            if (result?.IsSuccess == true)
            {
                _securityRepository.AddAuditLog(UserId, "Asset Status Changed", "Assets", assetId, $"{status} . Reason: {notes} . {existingAsset?.AssetNumber}", JsonSerializer.Serialize(existingAsset), JsonSerializer.Serialize(result));
                return Ok(result.Message);
            }

            else
            {
                _securityRepository.AddAuditLog(UserId, "Asset Update Failed", "Assets", assetId, "Failed", null, JsonSerializer.Serialize(result));
                return BadRequest("Something went wrong.");
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete]
        public IActionResult DecommisionedByAssetID(int assetID)
        {
            var existingAsset = _assetRepository.GetAssetByAssetID(UserId, assetID);
            var result = _assetRepository.DecommisionedByAssetID(UserId, assetID);

            if (result?.IsSuccess == true)
            {
                _securityRepository.AddAuditLog(UserId, "Asset Decommissioned", "Assets", assetID,$"{existingAsset?.Account} . {existingAsset?.Fleet}" ,JsonSerializer.Serialize(existingAsset), JsonSerializer.Serialize(result));
                return Ok(result.Message);
            }

            else
            {
                _securityRepository.AddAuditLog(UserId, "Asset Decommissioned Failed", "Assets", assetID, "Failed", null, JsonSerializer.Serialize(result));
                return BadRequest("Something went wrong.");
            }
        }

        [HttpGet]
        public IActionResult GetAssetEventDeatils(string assetNumber)
        {
            if(assetNumber != null)
            {
                List<Proc_GetAssetEventDeatils?> result = _assetRepository.GetAssetEventDeatils(assetNumber);
                return Ok(result);
            }
            return BadRequest("Something went wrong.");
        }

    }
}
