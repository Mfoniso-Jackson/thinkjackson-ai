"""Deterministic offline provider for development and tests.

Produces transparent PNGs derived from a hash of the prompt so the full
studio journey works without a paid API key.
"""

import hashlib
import io

from PIL import Image, ImageDraw

from .base import GeneratedImage, GenerationResult, ProviderError

_SIZES = {"1:1": (1024, 1024), "2:3": (1024, 1536), "3:2": (1536, 1024)}


class MockImageProvider:
    name = "mock"
    model = "mock-geometric-v1"

    def __init__(self, fail_times: int = 0) -> None:
        # For tests: raise a retryable error on the first `fail_times` calls.
        self.fail_times = fail_times
        self.calls = 0

    def _render(self, seed: bytes, size: tuple[int, int]) -> bytes:
        img = Image.new("RGBA", size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        w, h = size
        for i in range(12):
            b = seed[i * 2 : i * 2 + 2]
            x, y = b[0] / 255 * w, b[1] / 255 * h
            r = 60 + seed[(i + 5) % len(seed)] % 200
            colour = (seed[i], seed[(i + 7) % 32], seed[(i + 13) % 32], 230)
            shape = [x - r, y - r, x + r, y + r]
            (draw.ellipse if i % 2 else draw.rectangle)(shape, fill=colour)
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        return buf.getvalue()

    def generate(self, prompt: str, aspect_ratio: str, variations: int) -> GenerationResult:
        self.calls += 1
        if self.calls <= self.fail_times:
            raise ProviderError("mock provider transient failure")
        size = _SIZES.get(aspect_ratio, _SIZES["1:1"])
        images = [
            GeneratedImage(
                data=self._render(hashlib.sha256(f"{prompt}:{i}".encode()).digest(), size),
                mime_type="image/png",
                cost_minor=0,
            )
            for i in range(variations)
        ]
        return GenerationResult(provider=self.name, model=self.model, images=images)

    def edit(self, image: bytes, instruction: str) -> GenerationResult:
        seed = hashlib.sha256(image[:4096] + instruction.encode()).digest()
        data = self._render(seed, _SIZES["1:1"])
        return GenerationResult(
            provider=self.name,
            model=self.model,
            images=[GeneratedImage(data=data, mime_type="image/png", cost_minor=0)],
        )
