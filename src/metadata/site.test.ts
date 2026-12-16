import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { SITE } from "./site";

/**
 * Reads the dimensions out of the PNG header. The share image is a binary
 * asset, so the only honest way to check it is to look at the bytes instead of
 * trusting a comment next to the meta tag.
 */
function readPngSize(buffer: Buffer): { width: number; height: number } {
  const pngSignature = "89504e470d0a1a0a";

  if (buffer.subarray(0, 8).toString("hex") !== pngSignature) {
    throw new Error("The share image is not a PNG file.");
  }

  // 8-byte signature, 4-byte chunk length, 4-byte "IHDR", then width and
  // height as big-endian uint32 at offsets 16 and 20.
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
}

const shareImage = readFileSync(
  new URL(`../../public/${SITE.ogImage.path}`, import.meta.url),
);

describe("share image", () => {
  it("exists and is a PNG", () => {
    expect(() => readPngSize(shareImage)).not.toThrow();
  });

  it("matches the dimensions declared in the metadata", () => {
    expect(readPngSize(shareImage)).toEqual({
      width: SITE.ogImage.width,
      height: SITE.ogImage.height,
    });
  });

  it("keeps the 1.91:1 ratio social cards crop to", () => {
    const { width, height } = readPngSize(shareImage);

    expect(width).toBe(1200);
    expect(height).toBe(630);
  });
});
