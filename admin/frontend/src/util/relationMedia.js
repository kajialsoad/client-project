import { baseURL } from "./Config";

const EXTENSION_REGEX = /\.([a-z0-9]+)(?:[?#].*)?$/i;

export const RELATION_MEDIA_ACCEPT =
  ".svga,.webp,.webm,.mov,.mp4,.mp3,.wav,.gif,.png,.jpg,.jpeg,video/webm,video/mp4,video/quicktime,audio/mpeg,image/png,image/jpeg,image/webp,image/gif";

export const isMediaPayload = (value) =>
  !!value && typeof value === "object" && !Array.isArray(value);

const normalizeRelativeUrl = (value) => {
  if (!value) return null;
  if (
    value.startsWith("data:") ||
    value.startsWith("blob:") ||
    value.startsWith("http://") ||
    value.startsWith("https://")
  ) {
    return value;
  }

  return baseURL + value.replace(/^\//, "");
};

const getPayloadField = (media, field) => {
  if (!isMediaPayload(media)) return null;
  return media[field] || null;
};

export const getMediaPreviewUrl = (media) => {
  if (!media) return null;

  if (typeof media === "string") {
    return normalizeRelativeUrl(media);
  }

  const previewUrl = getPayloadField(media, "previewUrl");
  if (previewUrl) return previewUrl;

  const dataUrl = getPayloadField(media, "dataUrl");
  if (dataUrl) return dataUrl;

  const path = getPayloadField(media, "path");
  if (path) return normalizeRelativeUrl(path);

  return null;
};

export const getMediaFileName = (media) => {
  if (!media) return "";

  if (typeof media === "string") {
    const cleanValue = media.split("?")[0].split("#")[0];
    const parts = cleanValue.split("/");
    return parts[parts.length - 1] || "";
  }

  return (
    getPayloadField(media, "fileName") ||
    getPayloadField(media, "name") ||
    getPayloadField(media, "path") ||
    ""
  );
};

export const getMediaExtension = (media) => {
  const fileName = getMediaFileName(media);
  const fileNameMatch = fileName.match(EXTENSION_REGEX);
  if (fileNameMatch) {
    return fileNameMatch[1].toLowerCase();
  }

  const previewUrl = getMediaPreviewUrl(media);
  const previewMatch = previewUrl ? previewUrl.match(EXTENSION_REGEX) : null;
  if (previewMatch) {
    return previewMatch[1].toLowerCase();
  }

  if (typeof media === "string" && media.startsWith("data:")) {
    const mimeMatch = media.match(/^data:([^;]+);base64,/i);
    if (mimeMatch) {
      const mime = mimeMatch[1].toLowerCase();
      if (mime.includes("jpeg")) return "jpg";
      if (mime.includes("png")) return "png";
      if (mime.includes("gif")) return "gif";
      if (mime.includes("webp")) return "webp";
      if (mime.includes("svga")) return "svga";
    }
  }

  return "";
};

export const isSvgaMedia = (media) => getMediaExtension(media) === "svga";

export const createMediaPayload = (file) =>
  new Promise((resolve, reject) => {
    if (!file) {
      resolve(null);
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      resolve({
        dataUrl: reader.result,
        previewUrl: URL.createObjectURL(file),
        fileName: file.name,
        mimeType: file.type || "",
      });
    };

    reader.onerror = () => reject(reader.error || new Error("Failed to read media file."));
    reader.readAsDataURL(file);
  });
