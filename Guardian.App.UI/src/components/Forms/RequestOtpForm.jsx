import { useState } from "react";
import { login, signUp } from "../../services/authService";

export function RequestOtpForm({ mode, onCodeRequested }) {
  const [email, setEmail] = useState("");
  const isSignup = mode === "signup";
  const [errorMessage, setErrorMessage] = useState("");
  const [isAlertVisible, setIsAlertVisible] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSignup) {
      try {
        const result = await signUp(email, "");
        onCodeRequested(email, result.expiresAt);
      } catch (error) {
        const status = error.response?.status;

        if (status === 401) {
          setErrorMessage("Invalid email. Please try again.");
        } else {
          setErrorMessage("Something went wrong. Please try again.");
        }
        setIsAlertVisible(true);
      }
    } else {
      try {
        const result = await login(email, "");
        onCodeRequested(email, result.expiresAt);
      } catch (error) {
        const status = error.response?.status;

        if (status === 401) {
          setErrorMessage("Invalid email. Please try again.");
        } else {
          setErrorMessage("Something went wrong. Please try again.");
        }
        setIsAlertVisible(true);
      }
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <p className="eyebrow">Guardian access</p>
        <h2>{isSignup ? "Create your account" : "Login to your account"}</h2>
        <p>
          {isSignup
            ? "Enter your email to get started securely."
            : "We will send a one-time passcode to your email."}
        </p>
      </div>
      <label className="field" htmlFor={`${mode}-email`}>
        <span>Email address</span>
        <input
          id={`${mode}-email`}
          name="email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          required
        />
      </label>
      {isAlertVisible && (
        <div className="login-error" role="alert">
          <span className="login-error-icon">!</span>
          <span>{errorMessage}</span>
        </div>
      )}
      <button className="primary-button" type="submit">
        {isSignup ? "Continue with email" : "Send passcode"}
      </button>
    </form>
  );
}
