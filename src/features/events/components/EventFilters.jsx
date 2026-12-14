import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useState } from "react";
import { getCurrentPlaceName } from "@/features/events/services/locationService";
import Icon from "@/components/common/Icon.jsx";

function EventFilters({ filters, updateFilter }) {
  const [locationInput, setLocationInput] = useState(filters.location);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const handleLocationSubmit = (event) => {
    event.preventDefault();
    updateFilter("location", locationInput.trim());
  };

  const handleUseMyLocation = async () => {
    setLocating(true);
    setLocationError("");

    try {
      const place = await getCurrentPlaceName();
      setLocationInput(place);
    } catch (error) {
      setLocationError(error.message);
    } finally {
      setLocating(false);
    }
  };

  return (
    <div>
      <label>
        <span className="event-filter-label">
          <Icon name="monitor" className="event-icon" />
        Mode
        </span>
        <select
          value={filters.mode}
          onChange={(e) => updateFilter("mode", e.target.value)}
        >
          <option value="">ALL MODES</option>
          <option value="online">ONLINE</option>
          <option value="offline">OFFLINE</option>
        </select>
      </label>

      <label>
        <span className="event-filter-label">
          <Icon name="tag" className="event-icon" />
        Category
        </span>
        <select
          value={filters.category}
          onChange={(e) => updateFilter("category", e.target.value)}
        >
          <option value="">ALL CATEGORIES</option>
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
      </label>

      <form onSubmit={handleLocationSubmit}>
        <label htmlFor="event-location" className="event-filter-label">
          <Icon name="location" className="event-icon" />
          Location
        </label>
        <input
          id="event-location"
          type="search"
          value={locationInput}
          onChange={(event) => setLocationInput(event.target.value)}
          placeholder="Search location"
        />
        <Button type="submit">
          <Icon name="search" className="event-icon" />
          Search
        </Button>
        <Button
          className="event-filters__location-button"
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
      </form>

      {locationError && (
        <p role="alert">
          <Icon name="warning" className="event-icon" />
          {locationError}
        </p>
      )}
    </div>
  );
}

export default EventFilters;
