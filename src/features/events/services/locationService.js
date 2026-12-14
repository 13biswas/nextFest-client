function getCoordinates(options) {
  if (!navigator.geolocation) {
    return Promise.reject(
      new Error("Location is not supported by this browser."),
    );
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          latitude: coords.latitude,
          longitude: coords.longitude,
        }),
      (error) => {
        const message =
          error.code === error.PERMISSION_DENIED
            ? "Location permission was denied."
            : error.code === error.POSITION_UNAVAILABLE
              ? "Your current location could not be determined."
              : "Timed out while getting your location.";

        reject(new Error(message));
      },
      options,
    );
  });
}

async function reverseGeocode(coordinates, options = {}) {
  const params = new URLSearchParams({
    format: "jsonv2",
    lat: String(coordinates.latitude),
    lon: String(coordinates.longitude),
    ...options,
  });

  const response = await fetch(
    `https://nominatim.openstreetmap.org/reverse?${params}`,
  );

  if (!response.ok) {
    throw new Error("Could not look up your location.");
  }

  return response.json();
}

export async function getCurrentPlaceName() {
  const coordinates = await getCoordinates({
    timeout: 10000,
    maximumAge: 60000,
  });
  const result = await reverseGeocode(coordinates);
  const address = result.address || {};
  const place =
    address.city ||
    address.town ||
    address.village ||
    address.municipality ||
    address.suburb ||
    result.display_name;

  if (!place) {
    throw new Error("No nearby place name was found.");
  }

  return place;
}

export async function getCurrentLocationDetails() {
  const coordinates = await getCoordinates({
    enableHighAccuracy: true,
    timeout: 20000,
    maximumAge: 0,
  });

  const result = await reverseGeocode(coordinates, {
    addressdetails: "1",
    zoom: "18",
  });
  const address = result.address || {};
  const street = [address.house_number, address.road].filter(Boolean).join(" ");
  const city =
    address.city || address.town || address.village || address.municipality;

  const location = [
    street,
    address.neighbourhood || address.suburb,
    city,
    address.state,
    address.postcode,
    address.country,
  ]
    .filter(Boolean)
    .join(", ");

  const detailedLocation = location || result.display_name;

  if (!detailedLocation) {
    throw new Error("No address could be found for your location.");
  }

  return { location: detailedLocation, coordinates };
}

export async function getCurrentAddress() {
  const { location } = await getCurrentLocationDetails();
  return location;
}

export function getCurrentCoordinates() {
  return getCoordinates({
    enableHighAccuracy: true,
    timeout: 20000,
    maximumAge: 60000,
  });
}
