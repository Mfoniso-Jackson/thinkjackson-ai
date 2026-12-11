from app.config import Settings, get_settings

from .base import ImageGenerationProvider

_override: ImageGenerationProvider | None = None


def get_image_provider(settings: Settings | None = None) -> ImageGenerationProvider:
    if _override is not None:
        return _override
    s = settings or get_settings()
    if s.image_provider == "openai":
        from .openai_provider import OpenAIImageProvider

        return OpenAIImageProvider(s)
    from .mock import MockImageProvider

    return MockImageProvider()


def set_image_provider(provider: ImageGenerationProvider | None) -> None:
    """Test hook: force a specific provider instance."""
    global _override
    _override = provider
