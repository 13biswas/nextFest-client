import toast from "react-hot-toast";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import Icon from "@/components/common/Icon.jsx";
import "@/features/users/styles/ProfileEditForm.css";

function getInitialForm(user) {
  return {
    name: user?.name || "",
    major: user?.major || "",
    yearOfStudy: user?.yearOfStudy ?? "",
    campus: user?.campus || "",
    interests: user?.interests?.join(", ") || "",
    profileImage: user?.profileImage || "",
  };
}

export default function UserProfileEditForm({ user, onClose }) {
  const { handleUpdateProfile, handleUploadProfileImage } = useAuth();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(() => getInitialForm(user));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        major: form.major.trim(),
        campus: form.campus.trim(),
        yearOfStudy:
          form.yearOfStudy === "" ? undefined : Number(form.yearOfStudy),
        interests: form.interests
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      await handleUpdateProfile(payload);

      if (form.profileImageFile) {
        await handleUploadProfileImage(form.profileImageFile);
      }

      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(error.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="profile-form">
      <div className="form-group">
        <label htmlFor="name">
          <Icon name="user" className="settings-icon" />
          Full name
        </label>
        <input
          id="name"
          name="name"
          value={form.name}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label htmlFor="major">
          <Icon name="graduationCap" className="settings-icon" />
          Major
        </label>
        <input
          id="major"
          name="major"
          value={form.major}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label htmlFor="yearOfStudy">
          <Icon name="calendar" className="settings-icon" />
          Year of study
        </label>
        <input
          id="yearOfStudy"
          name="yearOfStudy"
          type="number"
          min="1"
          max="10"
          value={form.yearOfStudy}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label htmlFor="campus">
          <Icon name="building" className="settings-icon" />
          Institution
        </label>
        <input
          id="campus"
          name="campus"
          value={form.campus}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label htmlFor="interests">
          <Icon name="heart" className="settings-icon" />
          Interests
        </label>
        <input
          id="interests"
          name="interests"
          value={form.interests}
          onChange={handleChange}
          placeholder="Design, coding, music"
        />
      </div>

      <div className="form-group">
        <label htmlFor="profileImage">
          <Icon name="image" className="settings-icon" />
          Profile image
        </label>
        <input
          id="profileImage"
          name="profileImage"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) =>
            setForm((previous) => ({
              ...previous,
              profileImageFile: e.target.files?.[0] || null,
            }))
          }
        />
      </div>

      <div className="form-actions">
        <Button type="button" className="secondary-btn" onClick={onClose}>
          <Icon name="close" className="settings-icon" />
          Cancel
        </Button>

        <Button type="submit" className="primary-btn" disabled={saving}>
          {saving ? (
            <Loader className="loader--inline" label="Saving..." />
          ) : (
            <>
              <Icon name="check" className="settings-icon" />
              Save changes
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
