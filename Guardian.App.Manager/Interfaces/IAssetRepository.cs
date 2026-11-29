using Guardian.App.Entities.Models;
using Guardian.App.Common.Utilities;

namespace Guardian.App.Manager.Interfaces
{
    public interface IAssetRepository
    {
        List<Proc_GetAssets?> GetAssets(int userID,int pageNumber, int pageSize, string? searchText,string? status);
        Proc_AssetUploadReadSummary? AssetUploadedFileReadSummary(int? userID, string uploadSessionId, string uploadedFileName, string systemFileName, string createdDate, string uploadedFile_Path);
        Proc_CommonHelperResponse? UpdateAssetByAssetID(int userID,  int assetID, Proc_AssetsModel assetModel);
        Proc_CommonHelperResponse? UpdateAssetStatus(int userID, int assetID, string status, string notes);
        Proc_CommonHelperResponse? DecommisionedByAssetID(int userID,  int assetID);
        Proc_GetAssets? GetAssetByAssetID(int userId,int assetId);

        List<Proc_GetAssetEventDeatils?> GetAssetEventDeatils(string? assetNumber);

    }
}
