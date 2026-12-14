import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import { checkInAttendee } from "@/services/eventService";
import Icon from "@/components/common/Icon.jsx";
import "@/features/events/styles/EventAdmissionCard.css";

export default function EventAdmissionCard({ event }) {
  const { token } = useAuth();
  const [voucherCode, setVoucherCode] = useState("");

  const checkInMutation = useMutation({
    mutationFn: () => checkInAttendee(token, event._id, voucherCode),
    onSuccess: (response) => {
      setVoucherCode("");
      toast.success(response.message || "Attendee verified and admitted.");
    },
    onError: (error) => {
      toast.error(error.message || "Could not verify and admit attendee.");
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    checkInMutation.mutate();
  }

  return (
    <article className="event-admission-card">
      <h3>
        <Icon name="ticket" className="event-icon" />
        {event.title}
      </h3>
      {event.group?.name && (
        <p>
          <Icon name="users" className="event-icon" />
          Group: {event.group.name}
        </p>
      )}
      <p>
        <Icon name="calendar" className="event-icon" />
        Date: {new Date(event.date).toLocaleString()}
      </p>

      <form onSubmit={handleSubmit}>
        <label htmlFor={`voucher-${event._id}`}>
          <Icon name="ticket" className="event-icon" />
          Attendee voucher code
        </label>
        <input
          id={`voucher-${event._id}`}
          type="text"
          value={voucherCode}
          placeholder="A1B2C3D4E5F6G7H8"
          onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
          autoComplete="off"
          autoCapitalize="characters"
          maxLength={16}
          minLength={16}
          required
          aria-describedby={`voucher-help-${event._id}`}
        />
        <small id={`voucher-help-${event._id}`}>
          Enter the 16-character code from the attendee’s confirmation email.
        </small>

        <Button
          type="submit"
          disabled={
            checkInMutation.isPending || voucherCode.trim().length !== 16
          }
        >
          <Icon name="check" className="event-icon" />
          {checkInMutation.isPending ? (
            <Loader className="loader--inline" label="Verifying..." />
          ) : (
            "Verify and admit"
          )}
        </Button>
      </form>
    </article>
  );
}
