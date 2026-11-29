import { calculateMenuPosition } from "../../utils/table";

export function RowActionTrigger({ item, label, openMenu, setOpenMenu }) {
  return (
    <div className="row-actions-menu">
      <button
        className="row-actions-trigger"
        type="button"
        aria-label={`Actions for ${label}`}
        aria-haspopup="menu"
        //indicates menu open/closed
        aria-expanded={openMenu?.item?.id === item.id}
        onClick={(event) => {
          //get button position returns: top,left,right...and so on.
          const trigger = event.currentTarget.getBoundingClientRect();
          const position = calculateMenuPosition(trigger, 190, 170);
          //toggle menu
          setOpenMenu((currentMenu) =>
            //if same menu already open: close it
            currentMenu?.item?.id === item.id
              ? null
              : //otherwise open it
                {
                  item,
                  ...position,
                },
          );
        }}>
        <span aria-hidden="true">&#8942;</span>
      </button>
    </div>
  );
}
