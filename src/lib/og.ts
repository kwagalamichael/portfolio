import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";

const MIME_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}

/**
 * Loads the OpenGraph font files from `public/fonts` at build time.
 */
export async function getOgFonts() {
  try {
    const [cabinetGroteskBytes, clashDisplayBytes] = await Promise.all([
      readFile(join(process.cwd(), "public", "fonts", "CabinetGrotesk-Medium.ttf")),
      readFile(join(process.cwd(), "public", "fonts", "ClashDisplay-Semibold.ttf")),
    ]);

    return {
      cabinetGrotesk: toArrayBuffer(cabinetGroteskBytes),
      clashDisplay: toArrayBuffer(clashDisplayBytes),
    };
  } catch (error) {
    console.error("Failed to load fonts:", error);
    return null;
  }
}

/**
 * Resolves the avatar image as a data URI when stored locally in `public/`,
 * falling back to an absolute URL.
 */
export async function getOgAvatarSrc(
  avatarUrl: string | undefined,
  baseUrl: string
): Promise<string | undefined> {
  if (!avatarUrl) {
    return undefined;
  }

  if (avatarUrl.startsWith("/")) {
    try {
      const filePath = join(process.cwd(), "public", avatarUrl.slice(1));
      const fileBytes = await readFile(filePath);
      const mimeType = MIME_TYPES[extname(filePath).toLowerCase()] ?? "image/png";
      return `data:${mimeType};base64,${fileBytes.toString("base64")}`;
    } catch (error) {
      console.error("Failed to load local avatar:", error);
    }
  }

  return new URL(avatarUrl, baseUrl).toString();
}
