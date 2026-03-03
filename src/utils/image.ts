const CLOUDINARY_UPLOAD = "/upload/";

function isCloudinaryUrl(url: string): boolean {
  if (!url || typeof url !== "string") return false;
  return url.includes(CLOUDINARY_UPLOAD);
}

/**
 * Insert Cloudinary transformation string after "/upload/" in URL.
 * If url is not Cloudinary, returns original.
 */
export function transform(url: string, transformations: string): string {
  if (!isCloudinaryUrl(url)) return url;
  const idx = url.indexOf(CLOUDINARY_UPLOAD);
  if (idx === -1) return url;
  const prefix = url.slice(0, idx + CLOUDINARY_UPLOAD.length);
  const rest = url.slice(idx + CLOUDINARY_UPLOAD.length);
  return `${prefix}${transformations}/${rest}`;
}

/** 400x400 fill, gravity auto, q_auto, f_auto */
export function getThumbnail(url: string): string {
  return transform(url, "w_400,h_400,c_fill,g_auto,q_auto,f_auto");
}

/** Width 1200, crop limit, q_auto, f_auto */
export function getFull(url: string): string {
  return transform(url, "w_1200,c_limit,q_auto,f_auto");
}

/** Width 1600, q_auto, f_auto */
export function getHero(url: string): string {
  return transform(url, "w_1600,q_auto,f_auto");
}

/** Width 20, effect blur:1000, q_auto */
export function getBlur(url: string): string {
  return transform(url, "w_20,e_blur:1000,q_auto");
}
