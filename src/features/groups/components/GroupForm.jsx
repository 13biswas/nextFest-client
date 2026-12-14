import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import Icon from "@/components/common/Icon.jsx";
import toast from "react-hot-toast";
import { useState } from "react";
import {
  createGroup,
  updateGroup,
  uploadGroupDocuments,
} from "@/services/groupService";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import "@/features/groups/styles/GroupForm.css";
import "@/styles/shared/GoToLink.css";

function getInitialForm(group) {
  return {
    name: group?.name || "",
    description: group?.description || "",
    isPrivate: group?.isPrivate || false,
    logoFile: null,
    backgroundImageFile: null,
  };
}

export default function GroupForm({ group, isEditing, onSuccess, onClose }) {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => getInitialForm(group));
  const [errors, setErrors] = useState({});
  const [documents, setDocuments] = useState([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function handleFileChange(e) {
    const { name, files } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: files?.[0] || null,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!token) {
      setMessage("Please log in before creating a group.");
      return;
    }

    const currErrors = {};

    if (!form.name.trim()) {
      currErrors.name = "Please enter a group name.";
    }

    if (!form.description.trim()) {
      currErrors.description = "Please enter a group description.";
    }

    setErrors(currErrors);

    if (Object.keys(currErrors).length > 0) return;

    setLoading(true);
    setMessage("");

    try {
      const groupData = new FormData();
      groupData.append("name", form.name.trim());
      groupData.append("description", form.description.trim());
      groupData.append("isPrivate", String(form.isPrivate));

      if (form.logoFile) groupData.append("logo", form.logoFile);
      if (form.backgroundImageFile) {
        groupData.append("backgroundImage", form.backgroundImageFile);
      }

      if (isEditing) {
        await updateGroup(token, groupData, group._id);
      } else {
        const createdGroup = await createGroup(token, groupData);
        const createdGroupId = createdGroup.data._id;

        if (documents.length > 0) {
          await uploadGroupDocuments(token, createdGroupId, documents);
        }
      }

      await queryClient.invalidateQueries();

      toast.success(
        isEditing ? (
          "Group edited successfully"
        ) : (
          <>
            Group created successfully.{" "}
            <Link to="/my-groups" className="go-to-link">
              Go to your groups
            </Link>
          </>
        ),
      );

      if (onClose) onClose();
      if (onSuccess) onSuccess();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="group-form">
      <label>
        <span>
          <Icon name="clapperboard" className="group-icon" />
          Group name
        </span>
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
        />
        {errors.name && (
          <p id="name-error" className="event-form-error" role="alert">
            <Icon name="warning" className="group-icon" />
            {errors.name}
          </p>
        )}
      </label>

      <label>
        <span>
          <Icon name="file" className="group-icon" />
          Description
        </span>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows="6"
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description ? "description-error" : undefined
          }
        />
        {errors.description && (
          <p id="description-error" className="event-form-error" role="alert">
            <Icon name="warning" className="group-icon" />
            {errors.description}
          </p>
        )}
      </label>

      <label className="group-form__privacy">
        <input
          type="checkbox"
          name="isPrivate"
          checked={form.isPrivate}
          onChange={handleChange}
        />
        <Icon name="lock" className="group-icon" />
        Private group
      </label>

      <label htmlFor="groupLogo">
        <Icon name="image" className="group-icon" />
        Group logo
      </label>
      <input
        id="groupLogo"
        name="logoFile"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
      />

      <label htmlFor="groupBackground">
        <Icon name="image" className="group-icon" />
        Group background image
      </label>
      <input
        id="groupBackground"
        name="backgroundImageFile"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
      />

      {!isEditing && (
        <div className="form-docs">
          <label htmlFor="eventDocuments">
            <Icon name="file" className="group-icon" />
            Group Guidelines and notices (PDFs)
          </label>
          <input
            id="eventDocuments"
            type="file"
            accept="application/pdf,.pdf"
            multiple
            onChange={(e) => {
              setDocuments(Array.from(e.target.files || []));
            }}
          />
        </div>
      )}

      {message && (
        <p>
          <Icon name="warning" className="group-icon" />
          {message}
        </p>
      )}

      <div>
        <Button type="button" onClick={onClose}>
          <Icon name="close" className="group-icon" />
          Cancel
        </Button>
        <Button type="submit" disabled={loading || saving}>
          {saving || loading ? (
            <Loader
              className="loader--inline"
              label={isEditing ? "Saving..." : "Creating..."}
            />
          ) : isEditing ? (
            <>
              <Icon name="check" className="group-icon" />
              Save Changes
            </>
          ) : (
            <>
              <Icon name="plus" className="group-icon" />
              Create group
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
