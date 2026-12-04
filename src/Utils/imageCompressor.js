async function decodeImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error("Unsupported or damaged photo."));
      image.src = url;
    });
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function compressImage(file, maxDimension = 1024, quality = 0.75) {
  let image;
  try {
    image = await decodeImage(file);
  } catch {
    const { isHeic, heicTo } = await import("heic-to/csp");
    if (!(await isHeic(file))) {
      throw new Error("This photo could not be opened. Try a JPEG, PNG, WebP, or HEIC photo.");
    }
    const converted = await heicTo({ blob: file, type: "image/jpeg", quality: 0.85 });
    image = await decodeImage(converted);
  }

  const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Your browser could not prepare this photo.");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const base64 = canvas.toDataURL("image/jpeg", quality);
  if (!base64.startsWith("data:image/jpeg;base64,")) {
    throw new Error("Your browser could not convert this photo to JPEG.");
  }
  return { base64, sizeKb: Math.round((base64.split(",")[1].length * 3) / 4096) };
}
