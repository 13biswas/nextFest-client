import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";
import "@/features/auth/styles/LoginSignupForm.css";

export default function LoginForm() {
  const navigate = useNavigate();
  const { handleLogin } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const nextErrors = {};

    if (!form.email.trim()) {
      nextErrors.email = "Please enter your email.";
    } else if (e.currentTarget.elements.email.validity.typeMismatch) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!form.password) {
      nextErrors.password = "Please enter your password.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);

    try {
      await handleLogin({ email: form.email.trim(), password: form.password });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <div className="auth-form__field">
        <input
          type="email"
          name="email"
          aria-label="Email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          className="auth-form__input"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        {errors.email && (
          <p id="email-error" className="auth-form__error" role="alert">
            {errors.email}
          </p>
        )}
      </div>

      <div className="auth-form__field">
        <input
          type="password"
          name="password"
          aria-label="Password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          className="auth-form__input"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
        />
        {errors.password && (
          <p id="password-error" className="auth-form__error" role="alert">
            {errors.password}
          </p>
        )}
      </div>

      {error && (
        <p className="auth-form__error" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" disabled={loading} className="auth-form__submit">
        {loading ? (
          <Loader className="loader--inline" label="Logging in..." />
        ) : (
          "Log in"
        )}
      </Button>
      <p>
        <Link to="/forgot-password">Forgot password?</Link>
      </p>
    </form>
  );
}
