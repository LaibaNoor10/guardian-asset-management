import { useState } from "react";
import { updateUsername } from "../../services/authService";

export function SignUpForm({ email, onComplete }) {
  const [name, setName] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isAlertVisible, setIsAlertVisible] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      const response = await updateUsername(email, name);
      localStorage.setItem("token", response.token);
      onComplete(name);
      // eslint-disable-next-line no-unused-vars
    } catch (error) {
      setErrorMessage("Something went wrong. Please try again.");
      setIsAlertVisible(true);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <p className="eyebrow">One last step</p>
        <h2>Complete your profile</h2>
        <p>Tell us what to call you. You can finish the rest later.</p>
      </div>
      <label className="field" htmlFor="display-name">
        <span>Full name</span>
        <input
          id="display-name"
          name="displayName"
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          required
        />
      </label>
      <p className="verified-email">
        <span aria-hidden="true">&#10003;</span> {email} verified
      </p>
      {isAlertVisible && (
        <div className="login-error" role="alert">
          <span className="login-error-icon">!</span>
          <span>{errorMessage}</span>
        </div>
      )}
      <button className="primary-button" type="submit">
        Enter Guardian
      </button>
    </form>
  );
}
