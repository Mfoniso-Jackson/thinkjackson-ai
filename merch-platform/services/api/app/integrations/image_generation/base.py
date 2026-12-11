"""Vendor-neutral image generation interface (PRD section 12C).

The rest of the application only sees `GeneratedImage`; no provider's response
structure leaks past its adapter.
"""

from dataclasses import dataclass
from typing import Protocol

ASPECT_RATIOS = ("1:1", "2:3", "3:2")


class ProviderError(Exception):
    """Raised for provider failures. `retryable` tells the worker whether to retry."""

    def __init__(self, message: str, *, retryable: bool = True) -> None:
        super().__init__(message)
        self.retryable = retryable


@dataclass(frozen=True)
class GeneratedImage:
    data: bytes
    mime_type: str
    cost_minor: int


@dataclass(frozen=True)
class GenerationResult:
    provider: str
    model: str
    images: list[GeneratedImage]


class ImageGenerationProvider(Protocol):
    name: str

    def generate(self, prompt: str, aspect_ratio: str, variations: int) -> GenerationResult: ...

    def edit(self, image: bytes, instruction: str) -> GenerationResult: ...
