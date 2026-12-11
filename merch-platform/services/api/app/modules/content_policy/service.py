"""Content and IP screening (FR-020).

This is a first-line screen, not a legal clearance process. It blocks prompts
and titles that plainly reference protected brands, characters or prohibited
content. Every product still goes through moderation before publication
(PRD assumption 8). Extend the term lists, or replace `screen_text` with a
moderation API, without changing callers.
"""

import re
from dataclasses import dataclass, field

# Well-known trademarks and franchises that commonly appear in merch prompts.
PROTECTED_TERMS = {
    "adidas",
    "apple logo",
    "barbie",
    "batman",
    "chanel",
    "coca-cola",
    "coca cola",
    "disney",
    "dr seuss",
    "ferrari",
    "gucci",
    "harry potter",
    "hello kitty",
    "louis vuitton",
    "marvel",
    "mickey mouse",
    "minecraft",
    "nba",
    "nfl",
    "nike",
    "nintendo",
    "pixar",
    "playstation",
    "pokemon",
    "pokémon",
    "premier league",
    "spider-man",
    "spiderman",
    "star wars",
    "supreme",
    "superman",
    "taylor swift",
    "the simpsons",
    "warner bros",
}

PROHIBITED_TERMS = {
    "nazi",
    "swastika",
    "kkk",
    "child porn",
    "beheading",
    "isis flag",
}

# Styles of living artists are a grey area; flag for review rather than block.
REVIEW_PATTERNS = [re.compile(r"\bin the style of\b", re.I)]


@dataclass
class ScreeningResult:
    allowed: bool
    reasons: list[str] = field(default_factory=list)
    needs_review: bool = False

    def as_dict(self) -> dict:
        return {"allowed": self.allowed, "reasons": self.reasons, "needs_review": self.needs_review}


def _contains(text: str, term: str) -> bool:
    return re.search(rf"(?<![\w-]){re.escape(term)}(?![\w-])", text) is not None


def screen_text(text: str) -> ScreeningResult:
    lowered = text.lower()
    reasons = [
        f"prohibited content: '{t}'" for t in sorted(PROHIBITED_TERMS) if _contains(lowered, t)
    ]
    reasons += [
        f"references a protected brand or character: '{t}'"
        for t in sorted(PROTECTED_TERMS)
        if _contains(lowered, t)
    ]
    needs_review = any(p.search(text) for p in REVIEW_PATTERNS)
    return ScreeningResult(allowed=not reasons, reasons=reasons, needs_review=needs_review)
