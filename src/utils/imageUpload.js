const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 0.82;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Failed to load image"));
    image.src = src;
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.readAsDataURL(file);
  });
}

export function readImageFileAsDataUrl(file) {
  return readFileAsDataUrl(file);
}

async function resizeImage(dataUrl, mimeType) {
  const image = await loadImage(dataUrl);
  const largestSide = Math.max(image.width, image.height);

  if (largestSide <= MAX_DIMENSION) {
    return dataUrl;
  }

  const scale = MAX_DIMENSION / largestSide;
  const width = Math.round(image.width * scale);
  const height = Math.round(image.height * scale);
  const canvas = document.createElement("canvas");

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Failed to prepare image");
  }

  context.drawImage(image, 0, 0, width, height);

  const outputMimeType = mimeType === "image/png" ? "image/png" : "image/jpeg";
  return canvas.toDataURL(outputMimeType, JPEG_QUALITY);
}

export async function fileToPersistedImage(file) {
  if (!file) return "";
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file");
  }

  const dataUrl = await readFileAsDataUrl(file);
  return resizeImage(dataUrl, file.type);
}

export async function filesToPersistedImages(files, limit = 5) {
  const selectedFiles = Array.from(files || []).slice(0, limit);
  return Promise.all(selectedFiles.map(fileToPersistedImage));
}
