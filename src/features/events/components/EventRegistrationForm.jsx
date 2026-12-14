import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useState } from "react";
import { getCurrentLocationDetails } from "@/features/events/services/locationService";
import Icon from "@/components/common/Icon.jsx";
import "@/features/events/styles/EventRegistrationForm.css";

function getInitialForm(user) {
  return {
    fullName: user?.name || "",
    email: user?.email || "",
    phoneNumber: "",
    gender: "",
    genderSelfDescription: "",
    location: "",
    geoLocation: null,
    campusName: user?.campus || "",
    major: user?.major || "",
    yearOfStudy: user?.yearOfStudy != null ? String(user.yearOfStudy) : "",
    termsAccepted: false,
  };
}

export default function EventRegistrationForm({
  user,
  onSubmit,
  onCancel,
  onSuccess,
}) {
  const [form, setForm] = useState(() => getInitialForm(user));
  const [errors, setErrors] = useState({});
  const [locationError, setLocationError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "location" ? { geoLocation: null } : {}),
    }));

    setErrors((previous) => ({ ...previous, [name]: "" }));
    setSubmitError("");
  }

  async function handleUseMyLocation() {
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
      setLocationError(error.message || "Could not determine your location.");
    } finally {
      setLocating(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    const phoneDigits = form.phoneNumber.replace(/\D/g, "");
    if (
      !/^\+?[\d\s().-]+$/.test(form.phoneNumber.trim()) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15
    ) {
      nextErrors.phoneNumber = "Please enter a valid phone number.";
    }

    if (!form.gender) {
      nextErrors.gender = "Please select a gender option.";
    }

    if (form.gender === "self-describe" && !form.genderSelfDescription.trim()) {
      nextErrors.genderSelfDescription = "Please describe your gender.";
    }

    if (!form.location.trim()) {
      nextErrors.location = "Please enter your location.";
    }

    if (!form.campusName.trim()) {
      nextErrors.campusName = "Please enter your institution.";
    }

    if (!form.major.trim()) {
      nextErrors.major = "Please enter your major.";
    }

    if (!form.yearOfStudy.trim()) {
      nextErrors.yearOfStudy =
        "Please enter your year of study or graduating year.";
    }

    if (!form.termsAccepted) {
      nextErrors.termsAccepted = "You must agree to the terms and conditions.";
    }

    setErrors(nextErrors);
    setSubmitError("");

    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);

    try {
      await onSubmit({
        ...form,
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        phoneNumber: form.phoneNumber.trim(),
        genderSelfDescription: form.genderSelfDescription.trim(),
        location: form.location.trim(),
        campusName: form.campusName.trim(),
        major: form.major.trim(),
        yearOfStudy: form.yearOfStudy.trim(),
      });

      onSuccess();
    } catch (error) {
      setSubmitError(error.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className="event-registration-form"
      onSubmit={handleSubmit}
      noValidate
    >
      <div className="event-registration-field">
        <label htmlFor="registration-full-name">
          <Icon name="user" className="event-icon" />
          Full name
        </label>
        <input
          id="registration-full-name"
          name="fullName"
          value={form.fullName}
          onChange={handleChange}
          autoComplete="name"
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={
            errors.fullName ? "registration-full-name-error" : undefined
          }
        />
        {errors.fullName && (
          <p id="registration-full-name-error" role="alert">
            <Icon name="warning" className="event-icon" />
            {errors.fullName}
          </p>
        )}
      </div>

      <div className="event-registration-field">
        <label htmlFor="registration-email">
          <Icon name="mail" className="event-icon" />
          Email
        </label>
        <input
          id="registration-email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={
            errors.email ? "registration-email-error" : undefined
          }
        />
        {errors.email && (
          <p id="registration-email-error" role="alert">
            <Icon name="warning" className="event-icon" />
            {errors.email}
          </p>
        )}
      </div>

      <div className="event-registration-field">
        <label htmlFor="registration-phone">
          <Icon name="phone" className="event-icon" />
          Phone number
        </label>
        <input
          id="registration-phone"
          name="phoneNumber"
          type="tel"
          value={form.phoneNumber}
          onChange={handleChange}
          autoComplete="tel"
          aria-invalid={Boolean(errors.phoneNumber)}
          aria-describedby={
            errors.phoneNumber ? "registration-phone-error" : undefined
          }
        />
        {errors.phoneNumber && (
          <p id="registration-phone-error" role="alert">
            <Icon name="warning" className="event-icon" />
            {errors.phoneNumber}
          </p>
        )}
      </div>

      <div className="event-registration-field">
        <label htmlFor="registration-gender">
          <Icon name="user" className="event-icon" />
          Gender
        </label>
        <select
          id="registration-gender"
          name="gender"
          value={form.gender}
          onChange={handleChange}
          aria-invalid={Boolean(errors.gender)}
          aria-describedby={
            errors.gender ? "registration-gender-error" : undefined
          }
        >
          <option value="">Select an option</option>
          <option value="female">Female</option>
          <option value="male">Male</option>
          <option value="non-binary">Non-binary</option>
          <option value="self-describe">I describe my gender as</option>
          <option value="prefer-not-to-say">Prefer not to say</option>
        </select>
        {errors.gender && (
          <p id="registration-gender-error" role="alert">
            <Icon name="warning" className="event-icon" />
            {errors.gender}
          </p>
        )}
      </div>

      {form.gender === "self-describe" && (
        <div className="event-registration-field">
          <label htmlFor="registration-gender-description">
            <Icon name="user" className="event-icon" />
            Gender description
          </label>
          <input
            id="registration-gender-description"
            name="genderSelfDescription"
            value={form.genderSelfDescription}
            onChange={handleChange}
            aria-invalid={Boolean(errors.genderSelfDescription)}
            aria-describedby={
              errors.genderSelfDescription
                ? "registration-gender-description-error"
                : undefined
            }
          />
          {errors.genderSelfDescription && (
            <p id="registration-gender-description-error" role="alert">
              <Icon name="warning" className="event-icon" />
              {errors.genderSelfDescription}
            </p>
          )}
        </div>
      )}

      <div className="event-registration-field event-registration-field--location">
        <label htmlFor="registration-location">
          <Icon name="location" className="event-icon" />
          Location
        </label>
        <div className="event-registration-location">
          <input
            id="registration-location"
            name="location"
            value={form.location}
            onChange={handleChange}
            autoComplete="address-level2"
            aria-invalid={Boolean(errors.location)}
            aria-describedby={
              errors.location
                ? "registration-location-error"
                : locationError
                  ? "registration-geolocation-error"
                  : undefined
            }
          />
          <Button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
          >
            {locating ? (
              <Loader className="loader--inline" label="Finding..." />
            ) : (
              <>
                <Icon name="location" className="event-icon" />
                Use my location
              </>
            )}
          </Button>
        </div>
        {errors.location && (
          <p id="registration-location-error" role="alert">
            <Icon name="warning" className="event-icon" />
            {errors.location}
          </p>
        )}
        {locationError && (
          <p id="registration-geolocation-error" role="alert">
            <Icon name="warning" className="event-icon" />
            {locationError}
          </p>
        )}
      </div>

      <div className="event-registration-field">
        <label htmlFor="registration-campus">
          <Icon name="building" className="event-icon" />
          Institution name
        </label>
        <input
          id="registration-campus"
          name="campusName"
          value={form.campusName}
          onChange={handleChange}
          aria-invalid={Boolean(errors.campusName)}
          aria-describedby={
            errors.campusName ? "registration-campus-error" : undefined
          }
        />
        {errors.campusName && (
          <p id="registration-campus-error" role="alert">
            <Icon name="warning" className="event-icon" />
            {errors.campusName}
          </p>
        )}
      </div>

      <div className="event-registration-field">
        <label htmlFor="registration-major">
          <Icon name="graduationCap" className="event-icon" />
          Major
        </label>
        <input
          id="registration-major"
          name="major"
          value={form.major}
          onChange={handleChange}
          aria-invalid={Boolean(errors.major)}
          aria-describedby={
            errors.major ? "registration-major-error" : undefined
          }
        />
        {errors.major && (
          <p id="registration-major-error" role="alert">
            <Icon name="warning" className="event-icon" />
            {errors.major}
          </p>
        )}
      </div>

      <div className="event-registration-field">
        <label htmlFor="registration-year">
          <Icon name="calendar" className="event-icon" />
          Year of study or graduating year
        </label>
        <input
          id="registration-year"
          name="yearOfStudy"
          value={form.yearOfStudy}
          onChange={handleChange}
          placeholder="For example, Year 2 or 2027"
          aria-invalid={Boolean(errors.yearOfStudy)}
          aria-describedby={
            errors.yearOfStudy ? "registration-year-error" : undefined
          }
        />
        {errors.yearOfStudy && (
          <p id="registration-year-error" role="alert">
            <Icon name="warning" className="event-icon" />
            {errors.yearOfStudy}
          </p>
        )}
      </div>

      <div className="event-registration-terms">
        <label htmlFor="registration-terms">
          <Icon name="file" className="event-icon" />
          <input
            id="registration-terms"
            name="termsAccepted"
            type="checkbox"
            checked={form.termsAccepted}
            onChange={handleChange}
            aria-invalid={Boolean(errors.termsAccepted)}
            aria-describedby={
              errors.termsAccepted ? "registration-terms-error" : undefined
            }
          />
          I agree to the event organizer's terms and consent to the use of my
          registration information to manage attendance.
        </label>
        {errors.termsAccepted && (
          <p id="registration-terms-error" role="alert">
            <Icon name="warning" className="event-icon" />
            {errors.termsAccepted}
          </p>
        )}
      </div>

      {submitError && (
        <p className="event-registration-form__submit-error" role="alert">
          <Icon name="warning" className="event-icon" />
          {submitError}
        </p>
      )}

      <div className="event-registration-actions">
        <Button type="button" onClick={onCancel} disabled={submitting}>
          <Icon name="close" className="event-icon" />
          Cancel
        </Button>
        <Button type="submit" disabled={submitting || locating}>
          {submitting ? (
            <Loader className="loader--inline" label="Submitting..." />
          ) : (
            <>
              <Icon name="check" className="event-icon" />
              Complete registration
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
