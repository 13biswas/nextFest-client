import Icon from "@/components/common/Icon.jsx";

export default function CompactEventCountdown({
  eventStarted,
  days,
  hours,
  minutes,
  seconds,
}) {
  if (eventStarted) {
    return (
      <p className="event-card__countdown event-card__countdown--started">
        <Icon name="check" className="event-icon" />
        Event started
      </p>
    );
  }

  const units = [
    { value: days, label: "d", name: "days" },
    { value: String(hours).padStart(2, "0"), label: "h", name: "hours" },
    {
      value: String(minutes).padStart(2, "0"),
      label: "m",
      name: "minutes",
    },
    {
      value: String(seconds).padStart(2, "0"),
      label: "s",
      name: "seconds",
    },
  ];

  return (
    <div
      className="event-card__countdown"
      role="timer"
      aria-label={`Starts in ${days} days, ${hours} hours, ${minutes} minutes, and ${seconds} seconds`}
    >
      <Icon name="clock" className="event-icon" />
      <span className="event-card__countdown-label">Starts in</span>
      <div className="event-card__countdown-units" aria-hidden="true">
        {units.map((unit) => (
          <span className="event-card__countdown-unit" key={unit.name}>
            <strong>{unit.value}</strong>
            <span>{unit.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
