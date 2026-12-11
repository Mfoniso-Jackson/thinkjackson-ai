"""OpenAI Images adapter.

Confirm request parameters against the current OpenAI Images API reference
before production use; only this file needs to change if they move.
"""

import base64

import httpx

from app.config import Settings

from .base import GeneratedImage, GenerationResult, ProviderError

_SIZES = {"1:1": "1024x1024", "2:3": "1024x1536", "3:2": "1536x1024"}
_BASE = "https://api.openai.com/v1"


class OpenAIImageProvider:
    name = "openai"

    def __init__(self, settings: Settings, client: httpx.Client | None = None) -> None:
        if not settings.openai_api_key:
            raise ProviderError("OPENAI_API_KEY is not configured", retryable=False)
        self.model = settings.openai_image_model
        self.quality = settings.openai_image_quality
        self.cost_minor = settings.openai_image_cost_minor
        self.client = client or httpx.Client(
            timeout=httpx.Timeout(180.0, connect=10.0),
            headers={"Authorization": f"Bearer {settings.openai_api_key}"},
        )

    def _parse(self, response: httpx.Response) -> GenerationResult:
        if response.status_code == 429 or response.status_code >= 500:
            raise ProviderError(f"OpenAI temporary error {response.status_code}")
        if response.status_code >= 400:
            # Content-policy rejections and bad requests are not worth retrying.
            try:
                message = response.json().get("error", {}).get("message", response.text)
            except ValueError:
                message = response.text
            raise ProviderError(f"OpenAI rejected request: {message[:300]}", retryable=False)
        items = response.json().get("data") or []
        images = [
            GeneratedImage(
                data=base64.b64decode(item["b64_json"]),
                mime_type="image/png",
                cost_minor=self.cost_minor,
            )
            for item in items
            if item.get("b64_json")
        ]
        if not images:
            raise ProviderError("OpenAI returned no images")
        return GenerationResult(provider=self.name, model=self.model, images=images)

    def generate(self, prompt: str, aspect_ratio: str, variations: int) -> GenerationResult:
        try:
            response = self.client.post(
                f"{_BASE}/images/generations",
                json={
                    "model": self.model,
                    "prompt": prompt,
                    "n": variations,
                    "size": _SIZES.get(aspect_ratio, "1024x1024"),
                    "quality": self.quality,
                    "background": "transparent",
                    "output_format": "png",
                },
            )
        except httpx.HTTPError as exc:
            raise ProviderError(f"OpenAI request failed: {exc}") from exc
        return self._parse(response)

    def edit(self, image: bytes, instruction: str) -> GenerationResult:
        try:
            response = self.client.post(
                f"{_BASE}/images/edits",
                data={"model": self.model, "prompt": instruction, "quality": self.quality},
                files={"image": ("image.png", image, "image/png")},
            )
        except httpx.HTTPError as exc:
            raise ProviderError(f"OpenAI request failed: {exc}") from exc
        return self._parse(response)
