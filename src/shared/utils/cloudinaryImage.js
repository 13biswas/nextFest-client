const UPLOAD_PATH = "/image/upload/";

export function getCloudinaryImageUrl(
  imageUrl,
  { width, height, crop = "limit" } = {},
) {
  if (typeof imageUrl !== "string" || !imageUrl) {
    return imageUrl;
  }

  const uploadIndex = imageUrl.indexOf(UPLOAD_PATH);

  // Leave non-Cloudinary URLs unchanged.
  if (uploadIndex === -1) {
    return imageUrl;
  }

  const transformations = ["f_auto", "q_auto"];

  if (width) transformations.push(`w_${width}`);

  if (height) {
    transformations.push(`h_${height}`, `c_${crop}`);

    if (crop === "fill") {
      transformations.push("g_auto");
    }
  } else if (width) {
    transformations.push("c_limit");
  }

  const insertionIndex = uploadIndex + UPLOAD_PATH.length;

  return (
    imageUrl.slice(0, insertionIndex) +
    `${transformations.join(",")}/` +
    imageUrl.slice(insertionIndex)
  );
}

export function getCloudinaryImageSrcSet(imageUrl, widths, options = {}) {
  if (typeof imageUrl !== "string" || !imageUrl.includes(UPLOAD_PATH)) {
    return undefined;
  }

  return widths
    .map(
      (width) =>
        `${getCloudinaryImageUrl(imageUrl, { ...options, width })} ${width}w`,
    )
    .join(", ");
}
