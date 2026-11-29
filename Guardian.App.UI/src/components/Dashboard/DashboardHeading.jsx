import { useNavigate } from "react-router";
import { getCurrentUser } from "../../utils/auth";
import dayjs from "dayjs";

export function DashboardHeading({ setActiveView }) {
  const user = getCurrentUser();
  const navigate = useNavigate();
  const today = dayjs().format("dddd, MMMM D, YYYY");

  return (
    <div className="dashboard-heading">
      <div>
        <p className="dashboard-eyebrow">{today}</p>
        <h1>Good morning, {user.username}</h1>
        <p className="dashboard-subtitle">
          Here is what is happening across your Guardian workspace.
        </p>
      </div>
      <button
        className="dashboard-action"
        type="button"
        onClick={() => {
          navigate("/add-assets");
          setActiveView("Assets");
        }}>
        <span aria-hidden="true">+</span> Add Assets
      </button>
    </div>
  );
}
