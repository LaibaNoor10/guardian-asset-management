import { useState } from "react";
import { useNavigate } from "react-router";
import { BrandPanel } from "./BrandPanel";
import { AuthModeTabs } from "./AuthModeTabs";
import { AuthFormCard } from "./AuthFormCard";
import { PanelFooter } from "./PanelFooter";
import "./AuthFlow.css";

export function AuthFlow() {
  const navigate = useNavigate();
  const [mode, setMode] = useState(
    () => sessionStorage.getItem("authMode") || "login",
  );

  const [step, setStep] = useState(
    () => sessionStorage.getItem("authStep") || "email",
  );

  const [email, setEmail] = useState(
    () => sessionStorage.getItem("authEmail") || "",
  );

  const [expiresAt, setExpiresAt] = useState(
    () => sessionStorage.getItem("authExpiresAt") || 0,
  );
  const [completed, setCompleted] = useState(false);

  function selectMode(nextMode) {
    setMode(nextMode);
    setStep("email");
    setEmail("");
    setCompleted(false);

    sessionStorage.setItem("authMode", nextMode);
    sessionStorage.setItem("authStep", "email");
    sessionStorage.removeItem("authEmail");
    sessionStorage.removeItem("authExpiresAt");
  }

  function handleCodeRequested(nextEmail, expiresAt) {
    setExpiresAt(expiresAt);
    setEmail(nextEmail);
    setStep("verify");

    sessionStorage.setItem("authEmail", nextEmail);
    sessionStorage.setItem("authExpiresAt", expiresAt);
    sessionStorage.setItem("authStep", "verify");
  }

  function handleVerified() {
    if (mode === "signup") {
      setStep("profile");
    } else {
      sessionStorage.setItem("guardianUser", "Jordan Davis");
      navigate("/dashboard");
    }
  }

  function handleChangeEmail() {
    setStep("email");
    sessionStorage.setItem("authStep", "email");
    sessionStorage.removeItem("authExpiresAt");
  }

  return (
    <main className="login-page">
      <section className="login-shell" aria-label="Guardian account access">
        <BrandPanel />

        <div className="form-panel">
          <AuthModeTabs mode={mode} onModeChange={selectMode} />
          <AuthFormCard
            mode={mode}
            step={step}
            email={email}
            completed={completed}
            expiresAt={expiresAt}
            onCodeRequested={handleCodeRequested}
            onVerified={handleVerified}
            onChangeEmail={handleChangeEmail}
            onComplete={() => setCompleted(true)}
          />
          <PanelFooter />
        </div>
      </section>
    </main>
  );
}
