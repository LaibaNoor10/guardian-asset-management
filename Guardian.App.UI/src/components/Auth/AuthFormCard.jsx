import { RequestOtpForm } from "../Forms/RequestOtpForm";
import { VerificationForm } from "../Forms/VerificationForm";
import { SignUpForm } from "../Forms/SignUpForm";

export function AuthFormCard({
  mode,
  step,
  email,
  completed,
  expiresAt,
  onCodeRequested,
  onVerified,
  onComplete,
  onChangeEmail,
}) {
  return (
    <div className="form-card">
      {completed ? (
        <div className="success-state">
          <span className="success-icon" aria-hidden="true">
            &#10003;
          </span>
          <p className="eyebrow">Access granted</p>
          <h2>Welcome back</h2>
          <p>Your email has been verified. You can now enter Guardian.</p>
        </div>
      ) : step === "email" ? (
        <RequestOtpForm mode={mode} onCodeRequested={onCodeRequested} />
      ) : step === "verify" ? (
        <VerificationForm
          email={email}
          mode={mode}
          changeEmail={onChangeEmail}
          expiresAt={expiresAt}
          onVerified={onVerified}
        />
      ) : (
        <SignUpForm email={email} onComplete={onComplete} />
      )}
    </div>
  );
}
