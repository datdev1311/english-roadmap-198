import { describe, it, expect } from "vitest";
import { extractYouTubeEmbedUrl } from "../lib/analytics";

describe("@english/web analytics utilities", () => {
  it("extracts embed URL from standard YouTube watch URL", () => {
    expect(extractYouTubeEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "https://www.youtube.com/embed/dQw4w9WgXcQ"
    );
  });

  it("extracts embed URL from short youtu.be URL", () => {
    expect(extractYouTubeEmbedUrl("https://youtu.be/dQw4w9WgXcQ?si=123")).toBe(
      "https://www.youtube.com/embed/dQw4w9WgXcQ"
    );
  });

  it("returns null for empty or non-YouTube URLs", () => {
    expect(extractYouTubeEmbedUrl(null)).toBeNull();
    expect(extractYouTubeEmbedUrl("https://example.com/video")).toBeNull();
  });
});

