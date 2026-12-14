import Button from "@/components/common/Button.jsx";
import Icon from "@/components/common/Icon.jsx";
import { useState } from "react";
import { changePassword } from "@/services/authService";
import "@/features/users/styles/ChangePasswordForm.css";

export default function ChangePasswordForm({ token, onClose }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (newPassword.length < 6 || confirmPassword.length < 6) {
      setError("New password and confirmation must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (newPassword === currentPassword) {
      setError("New password must be different from the current password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setSaving(true);

    try {
      const result = await changePassword(token, {
        currentPassword,
        newPassword,
      });
      setMessage(result.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (requestError) {
      setError(requestError.message || "Could not change password.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="change-password-form">
      <div className="change-password-form__field">
        <label htmlFor="currentPassword">
          <Icon name="lock" className="settings-icon" />
          Current password
        </label>
        <input
          id="currentPassword"
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          required
        />
      </div>

      <div className="change-password-form__field">
        <label htmlFor="newPassword">
          <Icon name="lock" className="settings-icon" />
          New password
        </label>
        <input
          id="newPassword"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
        />
      </div>

      <div className="change-password-form__field">
        <label htmlFor="confirmPassword">
          <Icon name="check" className="settings-icon" />
          Confirm new password
        </label>
        <input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
        />
      </div>

      {error && (
        <p className="change-password-form__error" role="alert">
          <Icon name="warning" className="settings-icon" />
          {error}
        </p>
      )}

      {message && (
        <p className="change-password-form__message" role="status">
          <Icon name="check" className="settings-icon" />
          {message}
        </p>
      )}

      <div className="change-password-form__actions">
        <Button
          className="change-password-form__button"
          type="button"
          onClick={onClose}
          disabled={saving}
        >
          <Icon name="close" className="settings-icon" />
          Cancel
        </Button>

        <Button
          className="change-password-form__button"
          type="submit"
          disabled={saving}
        >
          {saving ? (
            "Changing..."
          ) : (
            <>
              <Icon name="lock" className="settings-icon" />
              Change password
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
