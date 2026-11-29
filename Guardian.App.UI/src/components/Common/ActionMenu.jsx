//Allows rendering HTML outside the current component tree.
import { createPortal } from "react-dom";

export function ActionMenu({ openMenu, actions, getCurrentValue, onAction }) {
  if (!openMenu) return null;

  return createPortal(
    <div
      className="asset-actions-dropdown"
      role="menu"
      style={{
        top: openMenu.top,
        left: openMenu.left,
      }}>
      {
        //loops through action array. creates:Edit Asset,Mark as Decommissioned,Start Billing...and so on.
        actions
          //always show "edit"
          //hide the action whose value matches the asset's current status: if current status is "Active" then "Start Billing" button will not appear.
          .filter(([value]) => {
            const currentStatus = getCurrentValue?.(openMenu.item);

            // Always show Edit
            if (value === "Edit") return true;

            // Show Start Billing only for New Asset
            if (value === "Billing") {
              return currentStatus === "NewAsset";
            }

            // Hide action matching current status
            return currentStatus !== value;
          })
          .map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="menuitem"
              // disabled={
              //   //disable current status: if current status is "Active" then "Start Billing" button disabled.
              //   value !== "edit" &&
              //   openMenu?.item &&
              //   getCurrentValue?.(openMenu.item) === value
              // }
              //executes action
              onClick={() => onAction(openMenu.item, value)}>
              {label}
            </button>
          ))
      }
    </div>,
    document.body,
  );
}
