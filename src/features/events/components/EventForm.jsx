import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { formatDateTimeLocal } from "@/features/events/utils/dateUtils";
import {
  createEvent,
  updateEvent,
  uploadEventDocuments,
} from "@/services/eventService";
import { getCurrentLocationDetails } from "@/features/events/services/locationService";
import { toast } from "react-hot-toast";
import Icon from "@/components/common/Icon.jsx";
import "@/styles/shared/GoToLink.css";

function getInitialForm(event, groupId) {
  return {
    title: event?.title || "",
    date: formatDateTimeLocal(event?.date),
    mode: event?.mode || "offline",
    category: event?.category || "academic",
    location: event?.location || "",
    geoLocation: event?.geoLocation || null,
    description: event?.description || "",
    group: event?.group?._id || event?.group || groupId,
    registrationLimit: event?.registrationLimit ?? "",
    price: event?.price ?? 0,
  };
}

export default function EventForm({
  event = null,
  groupId = null,
  isEditing,
  onSuccess,
  onClose,
}) {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => getInitialForm(event, groupId));
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [documents, setDocuments] = useState([]);
  const [errors, setErrors] = useState({});

  const handleUseMyLocation = async () => {
    setLocating(true);
    setLocationError("");

    try {
      const { location, coordinates } = await getCurrentLocationDetails();

      setForm((previous) => ({
        ...previous,
        location,
        geoLocation: {
          type: "Point",
          coordinates: [coordinates.longitude, coordinates.latitude],
        },
      }));

      setErrors((previous) => ({ ...previous, location: "" }));
    } catch (error) {
      setLocationError(error.message);
    } finally {
      setLocating(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "location" ? { geoLocation: null } : {}),
    }));

    setErrors((previous) => ({ ...previous, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error("Please log in before creating an event.");
      return;
    }

    const currErrors = {};

    if (!form.title.trim()) {
      currErrors.title = "Please enter a title.";
    }

    const eventDate = new Date(form.date);

    if (!form.date || Number.isNaN(eventDate.getTime())) {
      currErrors.date = "Please enter a valid date and time.";
    } else if (eventDate.getTime() <= Date.now()) {
      currErrors.date = "Please choose a date and time in the future.";
    }

    if (!form.location.trim()) {
      currErrors.location = "Please enter a location.";
    }

    if (!form.description.trim()) {
      currErrors.description = "Please enter a description.";
    }

    const price = Number(form.price);

    if (form.price === "" || !Number.isFinite(price) || price < 0) {
      currErrors.price = "Enter a valid price of 0 or more.";
    }

    setErrors(currErrors);

    if (Object.keys(currErrors).length > 0) return;

    setLoading(true);

    const eventData = new FormData();

    eventData.append("title", form.title.trim());
    eventData.append("date", eventDate.toISOString());
    eventData.append("mode", form.mode);
    eventData.append("category", form.category);
    eventData.append("location", form.location.trim());
    eventData.append("description", form.description.trim());
    eventData.append("registrationLimit", form.registrationLimit);
    eventData.append("price", form.price);

    if (form.group) eventData.append("group", form.group);
    if (form.eventImage) eventData.append("eventImage", form.eventImage);
    if (form.geoLocation) {
      eventData.append("geoLocation", JSON.stringify(form.geoLocation));
    }
    try {
      if (isEditing) {
        await updateEvent(token, event._id, eventData);
      } else {
        const createdEvent = await createEvent(token, eventData);
        const createdEventId = createdEvent.data._id;

        if (documents.length > 0) {
          await uploadEventDocuments(token, createdEventId, documents);
        }
      }

      await queryClient.invalidateQueries({ queryKey: ["events"] });

      toast.success(
        isEditing ? (
          "Event edited successfully"
        ) : (
          <>
            Event created successfully.{" "}
            <Link to="/my-events" className="go-to-link">
              Go to your events
            </Link>
          </>
        ),
      );

      if (form.group) {
        await queryClient.invalidateQueries({
          queryKey: ["groups", "detail", form.group],
        });
      }

      if (onClose) onClose();
      if (onSuccess) onSuccess();
    } catch (error) {
      toast.error(error.message || "Could not save the event.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="event-form" onSubmit={handleSubmit}>
      {groupId && (
        <p className="event-form__group-notice">
          <Icon name="users" className="event-icon" />
          This event will be organized by this group.
        </p>
      )}
      <div className="form-group">
        <label>
          <Icon name="ticket" className="event-icon" />
          Title
        </label>
        <input
          type="text"
          name="title"
          value={form.title}
          onChange={handleChange}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? "title-error" : undefined}
        />
        {errors.title && (
          <p id="title-error" className="event-form-error" role="alert">
            <Icon name="warning" className="event-icon" />
            {errors.title}
          </p>
        )}
      </div>

      <div className="form-group">
        <label>
          <Icon name="calendar" className="event-icon" />
          Date
        </label>
        <input
          type="datetime-local"
          name="date"
          value={form.date}
          onChange={handleChange}
          aria-invalid={Boolean(errors.date)}
          aria-describedby={errors.date ? "date-error" : undefined}
        />
        {errors.date && (
          <p id="date-error" className="event-form-error" role="alert">
            <Icon name="warning" className="event-icon" />
            {errors.date}
          </p>
        )}
      </div>

      <div className="form-group">
        <label>
          <Icon name="monitor" className="event-icon" />
          Mode
        </label>
        <select name="mode" value={form.mode} onChange={handleChange}>
          <option value="offline">OFFLINE</option>
          <option value="online">ONLINE</option>
        </select>
      </div>

      <div className="form-group">
        <label>
          <Icon name="tag" className="event-icon" />
          Category
        </label>
        <select name="category" value={form.category} onChange={handleChange}>
          <option value="academic">ACADEMIC</option>
          <option value="social">SOCIAL</option>
          <option value="sports">SPORTS</option>
          <option value="career">CAREER</option>
          <option value="workshop">WORKSHOP</option>
          <option value="technology">TECHNOLOGY</option>
          <option value="music & arts">MUSIC &amp; ARTS</option>
          <option value="fashion">FASHION</option>
          <option value="entertainment">ENTERTAINMENT</option>
          <option value="other">OTHER</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="event-location">
          <Icon name="location" className="event-icon" />
          Location
        </label>

        <div style={{ display: "flex", gap: "8px" }}>
          <input
            id="event-location"
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
            aria-invalid={Boolean(errors.location)}
            aria-describedby={
              errors.location
                ? "location-error"
                : locationError
                  ? "location-geolocation-error"
                  : undefined
            }
            style={{ flex: 1 }}
          />

          <Button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
            className="primary-btn event-form__location-button"
          >
            {locating ? (
              <Loader
                className="loader--inline"
                label="Finding your location..."
              />
            ) : (
              <>
                <Icon name="location" className="event-icon" />
                Use my location
              </>
            )}
          </Button>
        </div>

        {errors.location && (
          <p id="location-error" className="event-form-error" role="alert">
            <Icon name="warning" className="event-icon" />
            {errors.location}
          </p>
        )}

        {locationError && (
          <p
            id="location-geolocation-error"
            className="event-form-error"
            role="alert"
          >
            <Icon name="warning" className="event-icon" />
            {locationError}
          </p>
        )}
      </div>

      <div className="form-group">
        <label>
          <Icon name="file" className="event-icon" />
          Description
        </label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows="2"
          aria-invalid={Boolean(errors.description)}
          aria-describedby={
            errors.description ? "description-error" : undefined
          }
        />
        {errors.description && (
          <p id="description-error" className="event-form-error" role="alert">
            <Icon name="warning" className="event-icon" />
            {errors.description}
          </p>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="eventImage">
          <Icon name="image" className="event-icon" />
          Event image
        </label>
        <input
          id="eventImage"
          name="eventImage"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="event-form__file-input"
          onChange={(event) =>
            setForm((previous) => ({
              ...previous,
              eventImage: event.target.files?.[0] || null,
            }))
          }
        />
      </div>

      <div className="form-group">
        <label htmlFor="registrationLimit">
          <Icon name="users" className="event-icon" />
          Registration limit
        </label>
        <input
          id="registrationLimit"
          name="registrationLimit"
          type="number"
          min="1"
          step="1"
          value={form.registrationLimit}
          onChange={handleChange}
          placeholder="Unlimited"
        />
      </div>

      <div className="form-group">
        <label htmlFor="price">
          <Icon name="creditCard" className="event-icon" />
          Participation price
        </label>
        <input
          id="price"
          name="price"
          type="number"
          min="0"
          step="0.01"
          value={form.price}
          onChange={handleChange}
          placeholder="0 = Free"
        />
        {errors.price && (
          <p className="event-form-error">
            <Icon name="warning" className="event-icon" />
            {errors.price}
          </p>
        )}
        <small>Enter 0 for a free event.</small>
      </div>

      {!isEditing && (
        <div className="form-docs">
          <label htmlFor="eventDocuments">
            <Icon name="file" className="event-icon" />
            Guidelines and notices (PDFs)
          </label>
          <input
            id="eventDocuments"
            type="file"
            accept="application/pdf,.pdf"
            className="event-form__file-input"
            multiple
            onChange={(e) => {
              setDocuments(Array.from(e.target.files || []));
            }}
          />
        </div>
      )}

      <div className="form-actions">
        <Button type="button" className="secondary-btn" onClick={onClose}>
          <Icon name="close" className="event-icon" />
          Cancel
        </Button>

        <Button type="submit" className="primary-btn" disabled={loading}>
          {loading ? (
            <Loader
              className="loader--inline"
              label={isEditing ? "Saving..." : "Creating..."}
            />
          ) : isEditing ? (
            <>
              <Icon name="check" className="event-icon" />
              Save Changes
            </>
          ) : (
            <>
              <Icon name="plus" className="event-icon" />
              Create Event
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
