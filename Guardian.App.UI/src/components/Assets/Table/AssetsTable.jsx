import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { AssetsModal } from "../Modal/AssetsModal";
import { RowActionTrigger } from "../../Common/RowActionTrigger";
import { TablePlaceholderRows } from "../../Common/TablePlaceholderRows";
import { ActionMenu } from "../../Common/ActionMenu";
import { assetActions } from "../../../config/assetFormConfig";
import { useDropdownMenu } from "../../../utils/hooks";
import { getPlaceholderCount } from "../../../utils/table";
import { toCssClass } from "../../../utils/layout";
import { startBillingByAssetID } from "../../../services/billingService";
import {
  getAssetByAssetId,
  updateAssetByAssetID,
  updateAssetStatus,
} from "../../../services/assetsService";

export function AssetsTable({ visibleAssets, onAssetUpdated, pageSize = 10 }) {
  const navigate = useNavigate();
  //current selected asset id
  const [selectedAssetId, setSelectedAssetId] = useState(null);

  //stores full asset object currently being edited.
  const [selectedAsset, setSelectedAsset] = useState(null);

  //stores edit, under repair, decommissioned
  const [selectedAction, setSelectedAction] = useState("Edit");

  //stores currently opened dropdown.
  const { openMenu, setOpenMenu } = useDropdownMenu();

  //stores success-message state
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  //keeps the table height consistent
  const placeholderCount = getPlaceholderCount(pageSize, visibleAssets.length);

  useEffect(() => {
    if (!selectedAssetId) return;

    async function loadAsset() {
      const data = await getAssetByAssetId(selectedAssetId);
      setSelectedAsset(data);
    }

    loadAsset();
  }, [selectedAssetId]);

  //Executed when user closes popup. Clear asset, reset action, and clear selected id.
  function closeAssetModal() {
    setSelectedAsset(null);
    setSelectedAction("Edit");
    setSelectedAssetId(null);
    setErrorMessage("");
  }

  //Runs when modal Save button clicked.
  async function handleSaveAsset(values) {
    try {
      let response;
      let updatedAsset;

      if (selectedAction === "Status") {
        // Status Change API
        response = await updateAssetStatus(
          selectedAssetId,
          values.device_State,
          values.notes,
        );

        updatedAsset = {
          ...selectedAsset,
          device_State:
            values.device_State === "Repaired" ? "Active" : values.device_State,
          notes: values.notes,
        };
      } else if (selectedAction === "Billing") {
        const billingModel = {
          ...values,
          fee: Number(values.fee),
          rentalTermMonths: Number(values.rentalTermMonths),
          device_State: "Active",
          monitored: "Yes",
        };

        // Start Billing
        response = await startBillingByAssetID(selectedAssetId, billingModel);

        // Update asset locally after successful billing
        updatedAsset = {
          ...selectedAsset,
          ...billingModel,

          device_State: "Active",
          monitored: "Yes",
        };
      } else {
        // Normal Edit Asset API
        updatedAsset = {
          ...selectedAsset,
          ...values,
        };

        response = await updateAssetByAssetID(selectedAssetId, updatedAsset);
      }

      // Update table only after API succeeds
      onAssetUpdated(updatedAsset);

      // Close modal
      closeAssetModal();

      // Show success message
      setSuccessMessage(response);

      // Automatically hide success message
      setTimeout(() => {
        setSuccessMessage("");
      }, 3000);
    } catch (error) {
      setErrorMessage(error.response.data.message);
    }
  }

  //Runs when dropdown menu item clicked
  function handleAssetAction(asset, status) {
    if (status === "Edit") {
      //store clicked row
      setSelectedAsset(null);
      //store ID: triggers useEffect
      setSelectedAssetId(asset.id);
      //set edit mode
      setSelectedAction("Edit");
      //close dropdown
      setOpenMenu(null);
      //stop execution
      return;
    }

    //store clicked row
    setSelectedAsset(asset);
    //store ID: triggers useEffect
    setSelectedAssetId(asset.id);
    //store action e.g. under repair, decommissioned
    setSelectedAction(status);
    //close dropdown
    setOpenMenu(null);
  }

  return (
    <div className="assets-page-table-wrap">
      <table className="assets-page-table">
        <thead>
          <tr>
            <th>Asset Number</th>
            <th>Account</th>
            <th>Fleet</th>
            <th>Vehicle</th>
            <th>Category</th>
            <th>Software Version</th>
            <th>Created By</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {visibleAssets.map((asset) => {
            const canShowActions = asset.device_State !== "Decommissioned";
            return (
              <tr key={asset.id}>
                <td>
                  <div className="asset-number-cell">
                    <div>
                      <button
                        className="asset-number-link"
                        type="button"
                        onClick={() =>
                          navigate(`/assets/${asset.id}/${asset.assetNumber}`)
                        }>
                        {asset.assetNumber}
                      </button>
                      <small>{asset.serial_Number}</small>
                    </div>
                    {/*rendering action triggers: in simple words three dots icon*/}
                    {canShowActions && (
                      <RowActionTrigger
                        item={asset}
                        label={asset.assetNumber}
                        openMenu={openMenu}
                        setOpenMenu={setOpenMenu}
                      />
                    )}
                  </div>
                </td>
                <td>{asset.account}</td>
                <td>{asset.fleet}</td>
                <td>{asset.vehicle}</td>
                <td>{asset.category}</td>
                <td>{asset.software_Version}</td>
                <td>{asset.createdBy}</td>
                <td>
                  <span
                    className={`asset-page-status ${toCssClass(asset.device_State)}`}>
                    {asset.device_State}
                  </span>
                </td>
              </tr>
            );
          })}
          {/*creates empty rows*/}
          <TablePlaceholderRows
            count={placeholderCount}
            colSpan={8}
            showEmptyMessage={!visibleAssets.length}
            emptyMessage="No assets match this view."
          />
        </tbody>
      </table>
      {/*Dropdown menu popup portal: only render if menu open.
      Rendered directly into: document.body*/}
      <ActionMenu
        openMenu={openMenu}
        actions={assetActions}
        getCurrentValue={(asset) => asset.device_State}
        onAction={handleAssetAction}
      />
      {
        //if selectedAsset != null then render modal
        selectedAsset && (
          <AssetsModal
            //pass current asset
            asset={selectedAsset}
            //close pop-up
            onClose={closeAssetModal}
            action={selectedAction}
            //when save is clicked inside the modal runs.
            onSave={handleSaveAsset}
          />
        )
      }
      {
        //Render the success message pop-up
        successMessage && <div className="success-popup">{successMessage}</div>
      }
      {
        //Render the error message pop-up
        errorMessage && <div className="error-popup">{errorMessage}</div>
      }
    </div>
  );
}
