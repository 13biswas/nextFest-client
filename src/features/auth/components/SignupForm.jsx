import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import "@/features/auth/styles/LoginSignupForm.css";

export default function SignupForm() {
  const navigate = useNavigate();
  const { handleSignup } = useAuth();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await handleSignup({
        name: form.name,
        email: form.email,
        password: form.password,
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="auth-form__field">
        <input
          type="text"
          name="name"
          aria-label="Full name"
          placeholder="Full name"
          value={form.name}
          onChange={handleChange}
          className="auth-form__input"
          required
        />
      </div>

      <div className="auth-form__field">
        <input
          type="email"
          name="email"
          aria-label="Email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          className="auth-form__input"
          required
        />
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
          minLength={6}
          required
        />
      </div>

      {error && <p className="auth-form__error">{error}</p>}

      <Button type="submit" disabled={loading} className="auth-form__submit">
        {loading ? (
          <Loader className="loader--inline" label="Creating account..." />
        ) : (
          "Sign up"
        )}
      </Button>
    </form>
  );
}
