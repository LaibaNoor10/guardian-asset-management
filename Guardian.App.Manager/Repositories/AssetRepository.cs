using Guardian.App.Database.Data;
using Guardian.App.Entities.Models;
using Guardian.App.Manager.Interfaces;
using Guardian.App.Common.Utilities;
using System.Text.Json;

namespace Guardian.App.Manager.Repositories
{
    public class AssetRepository : BaseRepository, IAssetRepository
    {
        public AssetRepository(DapperContext context) : base(context)
        {

        }

        public List<Proc_GetAssets?> GetAssets(int userID, int pageNumber,int pageSize,string? searchText, string? status)
        {
            return Query<Proc_GetAssets?>("Proc_GetAssets", new
            {
                UserID = userID,
                PageNumber = pageNumber,
                PageSize = pageSize,
                SearchText = searchText,
                Status = status
            }).ToList();
        }

        public Proc_AssetUploadReadSummary? AssetUploadedFileReadSummary(int? userID, string uploadSessionId, string uploadedFileName, string systemFileName, string createdDate, string uploadedFile_Path)
        {
            return QueryFirstOrDefault<Proc_AssetUploadReadSummary>("Proc_AddAssetBulkUpload", new 
            {
                UserID = userID,
                UploadSessionId = uploadSessionId,
                UploadedFileName = uploadedFileName,
                SystemFileName = systemFileName,
                CreatedDate = createdDate,
                UploadedFile_Path = uploadedFile_Path
            });
        }
        public Proc_CommonHelperResponse? UpdateAssetByAssetID(int userID, int assetID, Proc_AssetsModel assetModel)
        {
            return QueryFirstOrDefault<Proc_CommonHelperResponse>("Proc_UpdateAssetByAssetID", new
            {
                UserID = userID,
                AssetID = assetID,
                AssetJSON = JsonSerializer.Serialize(assetModel)
            });
        }
        public Proc_CommonHelperResponse? UpdateAssetStatus(int userID, int assetID, string status, string notes)
        {
            return QueryFirstOrDefault<Proc_CommonHelperResponse>("Proc_UpdateAssetStatus", new
            {
                UserID = userID,
                AssetID = assetID,
                Status = status,
                Notes=notes
            });
        }

        public Proc_CommonHelperResponse? DecommisionedByAssetID(int userID, int assetID)
        {
            return QueryFirstOrDefault<Proc_CommonHelperResponse>("Proc_DecommisionedByAssetID", new
            {
                UserID = userID,
                AssetID = assetID
            });
        }

        public Proc_GetAssets? GetAssetByAssetID(int userId,int assetId)
        {
            return QueryFirstOrDefault<Proc_GetAssets>("Proc_GetAssetByAssetID", new
            {
                UserID = userId,
                AssetID = assetId
            });
        }

        public List<Proc_GetAssetEventDeatils?> GetAssetEventDeatils(string? assetNumber)
        {
            return Query<Proc_GetAssetEventDeatils?>("Proc_GetAssetEventDeatils", new
            {
                AssetNumber= assetNumber
            }).ToList();
        }
    }
}
