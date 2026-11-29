import { useState } from "react";
import {
  actionDefinitions,
  billingInfoFields,
  assetFields,
} from "../../../config/assetFormConfig";
import { formatDate } from "../../../utils/time";
import { FormFields } from "./FormFields";
import "./AssetsModal.css";

export function AssetsModal({ asset, action = "Edit", onClose, onSave }) {
  const [formValues, setFormValues] = useState(() => {
    if (action === "Billing") {
      const today = new Date();

      const startDate = new Date(today.getFullYear(), today.getMonth() + 1, 1);

      return {
        ...asset,
        billingStartDate: formatDate(startDate),
        billingEndDate: "",
        fee: "",
        rentalTermMonths: "",
      };
    }

    return {
      ...asset,
      billingStartDate: asset.billingStartDate
        ? asset.billingStartDate.split("T")[0]
        : "",
      billingEndDate: asset.billingEndDate
        ? asset.billingEndDate.split("T")[0]
        : "",
    };
  });

  // Get modal definition
  const definition = actionDefinitions[action] || actionDefinitions.Edit;

  // Determine which fields should be displayed
  const fields =
    action === "Edit" && asset.device_State === "Active"
      ? [...assetFields, ...billingInfoFields]
      : definition.fields;

  //Runs  whenever a form field changes
  function handleChange(event) {
    //e.g. <input name="fleet" value="Dubai" />
    const { name, value } = event.target;

    //updates only changed field
    setFormValues((prev) => {
      const updatedValues = {
        ...prev,
        [name]: value,
      };

      // Recalculate Billing End Date whenever
      // Rental Term OR Billing Start Date changes
      if (
        action === "Billing" &&
        (name === "rentalTermMonths" || name === "billingStartDate")
      ) {
        const startDate = new Date(updatedValues.billingStartDate);
        const rentalTermMonths = Number(updatedValues.rentalTermMonths);

        if (
          !isNaN(startDate.getTime()) &&
          Number.isInteger(rentalTermMonths) &&
          rentalTermMonths > 0
        ) {
          const endDate = new Date(startDate);

          // Add rental term in months
          endDate.setMonth(endDate.getMonth() + rentalTermMonths);

          // End of the previous day
          endDate.setDate(endDate.getDate() - 1);

          updatedValues.billingEndDate = formatDate(endDate);
        } else {
          updatedValues.billingEndDate = "";
        }
      }

      return updatedValues;
    });
  }

  //Form submitted
  function handleSubmit(event) {
    event.preventDefault();
    //call parent, this eventually executes: handleSaveAsset() inside AssetTable
    onSave(formValues);
  }

  return (
    <div
      className="asset-modal-backdrop"
      role="presentation"
      //click outside modal: close popup
      onMouseDown={onClose}>
      <section
        className="asset-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="asset-modal-title"
        //without this: clicking inside modal would also close it.
        onMouseDown={(event) => event.stopPropagation()}>
        <div className="asset-modal-heading">
          <div>
            <p className="card-kicker">{definition.kicker}</p>
            <h2 id="asset-modal-title">{definition.title}</h2>
          </div>
          <button
            className="asset-modal-close"
            type="button"
            aria-label="Close"
            onClick={onClose}>
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="asset-modal-fields">
            {/*Dynamic Form Rendering
             */}
            <FormFields
              fields={fields}
              formValues={formValues}
              handleChange={handleChange}
            />
          </div>
          <div className="asset-modal-actions">
            {/*close popup*/}
            <button
              className="asset-modal-cancel"
              type="button"
              onClick={onClose}>
              Cancel
            </button>
            {/*save: triggers handleSubmit()*/}
            <button className="asset-modal-save" type="submit">
              {definition.submitLabel}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
