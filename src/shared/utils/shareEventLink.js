export async function shareEventLink(event) {
  const url = new URL(`/events/${event._id}`, window.location.origin).href;

  if (navigator.share) {
    await navigator.share({ title: event.title, url });
    return;
  }

  if (!navigator.clipboard) {
    throw new Error("Sharing is unavailable in this browser.");
  }

  await navigator.clipboard.writeText(url);
}
