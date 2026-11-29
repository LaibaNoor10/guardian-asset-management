//Keeps the table height consistent
export function getPlaceholderCount(pageSize, itemCount) {
  return Math.max(0, pageSize - itemCount);
}

//Calculate action menu position on the page
export function calculateMenuPosition(trigger, menuWidth, menuHeight) {
  //8 pixels spacing
  const gap = 8;

  //checks if enough space exists
  const opensRight = trigger.right + gap + menuWidth <= window.innerWidth - gap;

  //calculate left: open right side if space, otherwise left side
  const left = opensRight
    ? trigger.right + gap
    : Math.max(gap, trigger.left - menuWidth - gap);

  //calculate top: open if enough space below, otherwise open above
  const top =
    trigger.bottom + gap + menuHeight <= window.innerHeight - gap
      ? trigger.bottom + gap
      : Math.max(gap, trigger.top - menuHeight - gap);

  return { top, left };
}

//Receives: asset and converts it into a consistent format. Returns a new object.
export function normalizeAsset(asset, index) {
  return {
    id: asset.assetID || `AST-${1042 - index}`,

    assetNumber: asset.assetNumber || "N/A",

    account: asset.account || "N/A",

    fleet: asset.fleet || "N/A",

    vehicle: asset.vehicle || "N/A",

    category: asset.type || asset.class || "N/A",

    group: asset.group || "N/A",

    serial_Number: asset.serial_Number || "N/A",

    imei: asset.imei || "N/A",

    device_State: asset.device_State || "Unknown",

    monitored: asset.monitored || "No",

    createdBy: asset.createdBy || "Unknown",

    createdDate: asset.createdDate || null,

    vehicle_Registration: asset.vehicle_Registration || "N/A",

    vehicle_Contact: asset.vehicle_Contact || "N/A",

    software_Version: asset.software_Version || "N/A",

    isBilling: asset.isBilling || false,

    billingEndDate: asset.billingEndDate || null,

    billingStartDate: asset.billingStartDate || null,

    fee: asset.fee || 0.0,

    rentalTermMonths: asset.rentalTermMonths || 0,
  };
}
