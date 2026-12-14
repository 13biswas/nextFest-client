import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useState } from "react";
import { getCurrentCoordinates } from "@/features/events/services/locationService";
import Icon from "@/components/common/Icon.jsx";
import "@/features/events/styles/NearbyEventsSlider.css";

export default function NearbyEventsSlider({
  nearby,
  setNearby,
  applyNearby,
  clearNearby,
}) {
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const handleUseMyLocation = async () => {
    setLocating(true);
    setLocationError("");

    try {
      const coordinates = await getCurrentCoordinates();
      setNearby((current) => ({ ...current, coordinates }));
    } catch (error) {
      setLocationError(error.message);
    } finally {
      setLocating(false);
    }
  };

  return (
    <fieldset className="nearby-events-slider">
      <legend>
        <Icon name="compass" className="event-icon" />
        Nearby events
      </legend>

      <Button
        className="nearby-events-slider__location-button"
        type="button"
        onClick={handleUseMyLocation}
        disabled={locating}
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

      {nearby.coordinates && (
        <>
          <label htmlFor="event-radius">
            <Icon name="map" className="event-icon" />
            Search radius: {nearby.radiusKm} km
          </label>
          <input
            id="event-radius"
            type="range"
            min="1"
            max="100"
            step="1"
            value={nearby.radiusKm}
            onChange={(e) =>
              setNearby((current) => ({
                ...current,
                radiusKm: Number(e.target.value),
              }))
            }
          />
          <Button type="button" onClick={applyNearby}>
            <Icon name="compass" className="event-icon" />
            Search nearby events
          </Button>
          <Button
            type="button"
            onClick={clearNearby}
          >
            <Icon name="close" className="event-icon" />
            Clear nearby search
          </Button>
        </>
      )}

      {locationError && (
        <p role="alert">
          <Icon name="warning" className="event-icon" />
          {locationError}
        </p>
      )}
    </fieldset>
  );
}
