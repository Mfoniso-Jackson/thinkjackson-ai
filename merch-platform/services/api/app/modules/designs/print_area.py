"""Print-readiness rules (FR-027, FR-028, AI-08).

Print areas below are planning targets in inches. In Sprint 2 they are
replaced by the exact print-area dimensions of the approved Printify
blueprint/provider for each category; the checks themselves stay the same.
"""

from dataclasses import dataclass
from typing import Literal

Category = Literal["tshirt", "hoodie", "mug", "tote"]

PRINT_AREAS_IN: dict[str, tuple[float, float]] = {
    "tshirt": (12.0, 16.0),
    "hoodie": (12.0, 13.0),
    "mug": (8.5, 3.5),
    "tote": (14.0, 16.0),
}

TARGET_DPI = 300
MIN_OK_DPI = 200
MIN_ACCEPTABLE_DPI = 120
SAFE_MARGIN = 0.03  # fraction of the print area kept clear at each edge
DEFAULT_SCALE = 1 - 2 * SAFE_MARGIN  # largest centred placement that stays in the safe region


@dataclass(frozen=True)
class Placement:
    # Artwork's longest fitted side as a fraction of the print area.
    scale: float = DEFAULT_SCALE
    x: float = 0.5  # artwork centre, as a fraction of print-area width
    y: float = 0.5  # artwork centre, as a fraction of print-area height


def placed_size(img_w: int, img_h: int, area: tuple[float, float], scale: float):
    """Size of the artwork in inches when fitted into the print area at `scale`."""
    aw, ah = area
    fit = min(aw / img_w, ah / img_h)
    return img_w * fit * scale, img_h * fit * scale


def check(
    img_w: int,
    img_h: int,
    has_transparency: bool,
    category: str,
    placement: Placement | None = None,
) -> dict:
    if category not in PRINT_AREAS_IN:
        raise ValueError(f"Unknown category '{category}'")
    placement = placement or Placement()
    area = PRINT_AREAS_IN[category]
    issues: list[dict] = []

    if not 0.05 <= placement.scale <= 1.0:
        issues.append(
            {
                "level": "error",
                "code": "invalid_scale",
                "message": "Scale must be between 0.05 and 1.0 of the print area.",
            }
        )

    width_in, height_in = placed_size(img_w, img_h, area, placement.scale)
    dpi = round(min(img_w / width_in, img_h / height_in)) if width_in and height_in else 0

    if dpi < MIN_ACCEPTABLE_DPI:
        issues.append(
            {
                "level": "error",
                "code": "low_resolution",
                "message": f"Effective resolution is {dpi} DPI at this size; at least "
                f"{MIN_ACCEPTABLE_DPI} DPI is needed. Upscale the artwork or print it smaller.",
            }
        )
    elif dpi < MIN_OK_DPI:
        issues.append(
            {
                "level": "warning",
                "code": "marginal_resolution",
                "message": f"Effective resolution is {dpi} DPI; {TARGET_DPI} DPI is recommended.",
            }
        )

    # Bounds of the artwork in normalised print-area coordinates.
    half_w = width_in / area[0] / 2
    half_h = height_in / area[1] / 2
    left, right = placement.x - half_w, placement.x + half_w
    top, bottom = placement.y - half_h, placement.y + half_h
    eps = 1e-9
    if left < -eps or top < -eps or right > 1 + eps or bottom > 1 + eps:
        issues.append(
            {
                "level": "error",
                "code": "outside_print_area",
                "message": "Part of the artwork falls outside the printable area.",
            }
        )
    elif (
        left < SAFE_MARGIN - eps
        or top < SAFE_MARGIN - eps
        or right > 1 - SAFE_MARGIN + eps
        or bottom > 1 - SAFE_MARGIN + eps
    ):
        issues.append(
            {
                "level": "warning",
                "code": "outside_safe_region",
                "message": "Artwork is very close to the edge and may be trimmed.",
            }
        )

    if not has_transparency and category in ("tshirt", "hoodie", "tote"):
        issues.append(
            {
                "level": "info",
                "code": "no_transparency",
                "message": "Artwork has no transparent background; its full rectangle "
                "will be printed onto the fabric.",
            }
        )

    return {
        "category": category,
        "print_ready": not any(i["level"] == "error" for i in issues),
        "effective_dpi": dpi,
        "target_dpi": TARGET_DPI,
        "print_area_in": {"width": area[0], "height": area[1]},
        "placed_size_in": {"width": round(width_in, 2), "height": round(height_in, 2)},
        "required_pixels_at_target": {
            "width": round(width_in * TARGET_DPI),
            "height": round(height_in * TARGET_DPI),
        },
        "issues": issues,
    }
