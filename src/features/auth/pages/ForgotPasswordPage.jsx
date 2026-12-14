import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useState } from "react";
import { Link } from "react-router-dom";
import { requestPasswordReset } from "@/services/authService";
import "@/features/auth/styles/LoginSignupForm.css";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const result = await requestPasswordReset(email);
      setMessage(result.message);
    } catch (err) {
      setError(err.message || "Could not request a password reset");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <h2>Forgot password</h2>

      <form onSubmit={handleSubmit}>
        <div className="auth-form__field">
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="auth-form__input"
            required
          />
        </div>

        {message && <p>{message}</p>}
        {error && <p className="auth-form__error">{error}</p>}

        <Button type="submit" disabled={loading} className="auth-form__submit">
          {loading ? (
            <Loader className="loader--inline" label="Sending..." />
          ) : (
            "Send reset link"
          )}
        </Button>
      </form>

      <p>
        <Link to="/login">Back to login</Link>
      </p>
    </main>
  );
}
