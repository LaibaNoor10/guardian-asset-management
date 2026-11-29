import { useState, useEffect } from "react";
import { formatTime, getSecondsUntilExpiration } from "../../utils/time";
import { verifyPasscode, resendPasscode } from "../../services/authService";

export function VerificationForm({
  email,
  mode,
  changeEmail,
  expiresAt,
  onVerified,
}) {
  const [passCode, setPassCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [isResendCode, setIsResendCode] = useState(false);
  const [timeLeft, setTimeLeft] = useState(() =>
    getSecondsUntilExpiration(expiresAt),
  );
  const [currentExpiresAt, setCurrentExpiresAt] = useState(expiresAt);

  useEffect(() => {
    function updateTimeLeft() {
      setTimeLeft(getSecondsUntilExpiration(currentExpiresAt));
    }

    updateTimeLeft();
    const timer = setInterval(updateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [currentExpiresAt]);

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      const result = await verifyPasscode(email, passCode);
      sessionStorage.setItem("authUsername", result.username);
      localStorage.setItem("token", result.token);
      onVerified();
    } catch (error) {
      const status = error.response?.status;

      if (status === 401) {
        setErrorMessage("Invalid email or passcode. Please try again.");
      } else {
        setErrorMessage("Something went wrong. Please try again.");
      }
      setIsAlertVisible(true);
    }
  }

  async function handleResendPasscode() {
    try {
      setPassCode("");
      const result = await resendPasscode(email, passCode);

      setCurrentExpiresAt(result.expiresAt);

      sessionStorage.setItem("authExpiresAt", result.expiresAt);

      setIsResendCode(true);
      setErrorMessage("A new passcode has been sent.");
      setIsAlertVisible(true);

      setTimeout(() => {
        setIsAlertVisible(false);
      }, 5000);
    } catch (error) {
      const status = error.response?.status;

      if (status === 401) {
        setErrorMessage("Invalid email or passcode. Please try again.");
      } else {
        setErrorMessage("Something went wrong. Please try again.");
      }
      setIsResendCode(false);
      setIsAlertVisible(true);
    }
  }

  function handlePassCodeChange(event) {
    setIsAlertVisible(false);
    setPassCode(event.target.value.slice(0, 6));
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <button
        className="change-email-button"
        type="button"
        onClick={changeEmail}>
        <span aria-hidden="true">&#8592;</span> Change email
      </button>
      <div className="form-heading">
        <p className="eyebrow">Check your inbox</p>
        <h2>Enter your passcode</h2>
        <p>
          We sent a 6-character code to <strong>{email}</strong>.
        </p>
      </div>
      <label className="field" htmlFor="verification-code">
        <span>Verification code</span>
        <input
          className="verification-input"
          id="verification-code"
          name="verificationCode"
          type="text"
          inputMode="numeric"
          placeholder="xxxxxx"
          value={passCode}
          onChange={handlePassCodeChange}
          autoComplete="one-time-code"
          autoFocus
          required
        />
      </label>

      {timeLeft > 0 && (
        <p className="eyebrow">
          Code expires in <strong>{formatTime(timeLeft)}</strong>
        </p>
      )}

      {isAlertVisible && (
        <div
          className={isResendCode ? "login-resend-passcode" : "login-error"}
          role="alert">
          <span>{errorMessage}</span>
        </div>
      )}

      <button className="primary-button" type="submit" disabled={timeLeft <= 0}>
        Verify and {mode === "signup" ? "continue" : "login"}
      </button>

      <button
        className="resend-button"
        type="button"
        onClick={handleResendPasscode}>
        Did not receive it? <span>Resend code</span>
      </button>
    </form>
  );
}
