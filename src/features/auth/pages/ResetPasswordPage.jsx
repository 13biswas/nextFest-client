import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { resetPassword } from "@/services/authService";
import "@/features/auth/styles/LoginSignupForm.css";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const result = await resetPassword({ token, password });
      setMessage(result.message);
    } catch (err) {
      setError(err.message || "Could not reset the password");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <main className="auth-page">
        <h2>Invalid reset link</h2>
        <p>Request a new password reset link.</p>
        <Link to="/forgot-password">Forgot password</Link>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <h2>Choose a new password</h2>

      <form onSubmit={handleSubmit}>
        <div className="auth-form__field">
          <input
            type="password"
            name="password"
            placeholder="New password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="auth-form__input"
            minLength={6}
            required
          />
        </div>

        {message && <p>{message}</p>}
        {error && <p className="auth-form__error">{error}</p>}

        <Button type="submit" disabled={loading} className="auth-form__submit">
          {loading ? (
            <Loader className="loader--inline" label="Resetting..." />
          ) : (
            "Reset password"
          )}
        </Button>
      </form>

      {message && (
        <p>
          <Link to="/login">Go to login</Link>
        </p>
      )}
    </main>
  );
}
