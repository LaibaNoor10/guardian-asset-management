import { useState } from "react";
import { useNavigate } from "react-router";
import { getCurrentUser } from "../../utils/auth";
import { logout } from "../../services/authService";

export function Header({ activeView, setActiveView }) {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isProfilePinned, setIsProfilePinned] = useState(false);

  const navigate = useNavigate();

  const user = getCurrentUser();

  const profileInitials =
    user?.username
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((namePart) => namePart[0])
      .join("")
      .toUpperCase() || "U";

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      console.error("Logout API failed:", error);
    } finally {
      sessionStorage.clear();
      localStorage.removeItem("token");
      navigate("/");
    }
  }

  return (
    <header className="dashboard-nav">
      <a
        className="dashboard-brand"
        href="/dashboard"
        aria-label="Guardian overview">
        <span>G</span>
        GUARDIAN
      </a>

      <nav className="dashboard-links" aria-label="Main navigation">
        {["Overview", "Assets", "Billing", "Reports"].map((item) => (
          <button
            className={activeView === item ? "active" : ""}
            key={item}
            type="button"
            onClick={() => {
              setActiveView(item);
              item === "Overview"
                ? navigate("/dashboard")
                : navigate(`/` + item.toLowerCase());
            }}>
            {item}
          </button>
        ))}
      </nav>

      <div
        className="profile-menu"
        onMouseEnter={() => setIsProfileOpen(true)}
        onMouseLeave={() => {
          if (!isProfilePinned) {
            setIsProfileOpen(false);
          }
        }}>
        <button
          className="profile-trigger"
          type="button"
          aria-label="Open user details"
          aria-expanded={isProfileOpen}
          onClick={() => {
            if (isProfilePinned) {
              setIsProfilePinned(false);
              setIsProfileOpen(false);
              return;
            }

            setIsProfilePinned(true);
            setIsProfileOpen(true);
          }}>
          <span className="profile-avatar">{profileInitials}</span>
          <span className="profile-name">{user.username}</span>
        </button>
        {isProfileOpen && (
          <div className="profile-popover">
            <p className="profile-popover-label">SIGNED IN AS</p>
            <strong>{user.username}</strong>
            <span>{user.email}</span>
            <button type="button" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
