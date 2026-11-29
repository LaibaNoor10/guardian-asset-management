export function AuthModeTabs({ mode, onModeChange }) {
  return (
    <div
      className="form-switch"
      role="tablist"
      aria-label="Account access mode">
      <button
        className={mode === "login" ? "active" : ""}
        type="button"
        onClick={() => onModeChange("login")}>
        Log in
      </button>
      <button
        className={mode === "signup" ? "active" : ""}
        type="button"
        onClick={() => onModeChange("signup")}>
        Sign up
      </button>
    </div>
  );
}
