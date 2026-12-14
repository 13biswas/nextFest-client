const MAX_RECENT_EVENTS = 8;

function getStorageKey(userId) {
  return `campus-connect:recent-events:${userId}`;
}

export function getRecentEvents(userId) {
  try {
    const stored = localStorage.getItem(getStorageKey(userId));
    const events = stored ? JSON.parse(stored) : [];
    return Array.isArray(events) ? events : [];
  } catch {
    return [];
  }
}

export function rememberRecentEvent(userId, event) {
  if (!event?._id) return;

  const recentEvents = getRecentEvents(userId);
  const updatedEvent = {
    id: event._id,
    title: event.title,
    date: event.date,
    location: event.location,
    imageUrl: event.imageUrl,
  };

  const updatedEvents = [
    updatedEvent,
    ...recentEvents.filter((item) => item.id !== updatedEvent.id),
  ].slice(0, MAX_RECENT_EVENTS);

  localStorage.setItem(getStorageKey(userId), JSON.stringify(updatedEvents));
}

export function clearRecentEvents(userId) {
  if (!userId) return;

  localStorage.removeItem(getStorageKey(userId));
}
