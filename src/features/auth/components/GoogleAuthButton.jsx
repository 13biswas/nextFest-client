import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export default function GoogleAuthButton({ mode }) {
  const navigate = useNavigate();
  const { handleGoogleAuth } = useAuth();
  const [error, setError] = useState("");
  const [previousMode, setPreviousMode] = useState(mode);

  if (mode !== previousMode) {
    setPreviousMode(mode);
    setError("");
  }

  const handleSuccess = async ({ credential }) => {
    setError("");
    try {
      if (!credential) throw new Error("Google did not return a credential");
      await handleGoogleAuth({ mode, credential });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Google authentication failed");
    }
  };

  return (
    <div className="auth-page__google">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => setError("Google authentication failed")}
        text="continue_with"
      />
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
