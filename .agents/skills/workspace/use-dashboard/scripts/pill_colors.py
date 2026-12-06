import colorsys
import re
from collections.abc import Iterator
from json import dumps
from pathlib import Path
from typing import Final

from checks import DashboardSpecError, objects
from models import JsonObject, JsonValue, Tone

STYLESHEET: Final[Path] = (
    Path(__file__).resolve().parent.parent / "resources" / "web" / "src" / "index.css"
)

TONE_MODULE: Final[Path] = STYLESHEET.parent / "lib" / "tones.ts"
TONE_STYLES: Final[re.Pattern[str]] = re.compile(
    r"\bTONES\b[^{]*\{(.*?)\n\};", re.DOTALL
)

BADGE_TEXT: Final[re.Pattern[str]] = re.compile(
    r"(\w+):\s*\{[^}]*\bbadge:\s*\"[^\"]*?\btext-([\w-]+)"
)

VARIABLE: Final[re.Pattern[str]] = re.compile(r"--([\w-]+):\s*([^;]+);")
MIN_SATURATION: Final[float] = 0.2
MIN_DISTANCE: Final[float] = 0.15
PILL_MAX_LENGTH: Final[int] = 32
PORT_TO_PILL: Final[re.Pattern[str]] = re.compile(r"^port to\b", re.IGNORECASE)
RED_HUES: Final[tuple[float, float]] = (20 / 360, 325 / 360)
NO_ACTION_LABELS: Final[frozenset[str]] = frozenset(
    {
        "skip",
        "skipped",
        "none",
        "unchanged",
        "same",
        "no change",
        "no-change",
        "no action",
        "no-action",
        "n/a",
        "not applicable",
        "nothing",
        "ignore",
        "ignored",
    }
)

HSL = tuple[float, float, float]


def light_theme() -> dict[str, str]:
    """Return the light theme's custom properties."""

    text = STYLESHEET.read_text(encoding="utf-8")

    return next(
        variables
        for variables in (
            dict(VARIABLE.findall(block.split("}", 1)[0]))
            for block in text.split("{")[1:]
        )
        if "tone-sky" in variables
    )


def resolve(name: str, variables: dict[str, str]) -> HSL:
    """Return the HSL a custom property renders as, following var() references."""

    value = variables[name].strip()

    while value.startswith("var("):
        value = variables[value[6:-1].strip()].strip()

    hue, saturation, lightness = (float(part.rstrip("%")) for part in value.split())

    return hue / 360, saturation / 100, lightness / 100


def badge_text_colors() -> dict[Tone, str]:
    """Return the color variable each tone's badge text renders in, read from the page's tone module."""

    styles = TONE_STYLES.search(TONE_MODULE.read_text(encoding="utf-8"))

    if styles is None:
        raise RuntimeError(f"{TONE_MODULE.name} defines no TONES record")

    return {Tone(tone): color for tone, color in BADGE_TEXT.findall(styles.group(1))}


def is_gray(color: HSL) -> bool:
    """Return whether a color renders as gray rather than a hue of its own."""

    return color[1] < MIN_SATURATION


def is_red(color: HSL) -> bool:
    """Return whether a color falls in the red family, rose, pink and orange-red included."""

    return not is_gray(color) and not RED_HUES[0] <= color[0] < RED_HUES[1]


def distance(first: HSL, second: HSL) -> float:
    """Return the RGB distance between two HSL colors, from 0 for identical to about 1.7."""

    rgb = [
        colorsys.hls_to_rgb(hue, lightness, saturation)
        for hue, saturation, lightness in (first, second)
    ]

    return sum((a - b) ** 2 for a, b in zip(*rgb)) ** 0.5


def page_labels(dashboard: JsonObject, labels: list[str]) -> list[set[str]]:
    """Return, per page, the pill labels its content shows as inline code."""

    return [
        {label for label in labels if f"`{label}`" in dumps(page, ensure_ascii=False)}
        for page in objects(dashboard.get("pages"))
    ] or [set(labels)]


def label_tones(value: JsonValue, path: str) -> Iterator[tuple[str, str, str]]:
    """Yield each badge label the spec tones outside pills, with its tone and spec path, nested ones too."""

    if isinstance(value, list):
        for index, entry in enumerate(value):
            yield from label_tones(entry, f"{path}[{index}]")
    elif isinstance(value, dict):
        if (
            "tone" in value
            and isinstance(value.get("label"), str)
            and set(value) <= {"label", "tone"}
        ):
            yield str(value["label"]).replace("`", ""), str(value["tone"]), path
        elif (
            "tone" in value and isinstance(value.get("status"), str) and "url" in value
        ):
            yield (
                str(value["status"]).replace("`", ""),
                str(value["tone"]),
                f"{path}.status",
            )

        for key, entry in value.items():
            if key != "pills":
                yield from label_tones(entry, f"{path}.{key}")


def check_label_tones(dashboard: JsonObject) -> None:
    """Require one tone per label across the whole dashboard, a pills entry's tone applying everywhere."""

    seen = {
        str(pill["label"]): (str(pill.get("tone")), "pills")
        for pill in objects(dashboard.get("pills"))
    }

    for label, tone, path in label_tones(dashboard, "dashboard"):
        first = seen.setdefault(label, (tone, path))

        if first[0] != tone:
            raise DashboardSpecError(
                f"{path} gives {label} tone {tone} while {first[1]} gives it {first[0]}; "
                "a label keeps one tone on every page, so set it once in pills"
            )


def check_pill_lengths(dashboard: JsonObject) -> None:
    """Require every pill label to fit the cap, since a pill always shows its whole label on one line."""

    labels = [
        (str(pill["label"]).replace("`", ""), "pills")
        for pill in objects(dashboard.get("pills"))
    ] + [(label, path) for label, _, path in label_tones(dashboard, "dashboard")]

    for label, path in labels:
        if PORT_TO_PILL.match(label):
            raise DashboardSpecError(
                f"{path}: pill label {label!r} names a port target; "
                "use a change pill and name the repository in the entry's context"
            )

        if len(label) > PILL_MAX_LENGTH:
            raise DashboardSpecError(
                f"{path}: pill label {label!r} is {len(label)} characters; "
                f"pills show their whole label, so keep it to {PILL_MAX_LENGTH} or fewer"
            )


def check_pill_colors(dashboard: JsonObject) -> None:
    """Require pill colors to carry meaning: red for errors, gray for no-action values, a hue of its own otherwise."""

    check_label_tones(dashboard)
    check_pill_lengths(dashboard)

    pills = objects(dashboard.get("pills"))
    tones = {str(pill["label"]): pill.get("tone") for pill in pills}
    variables = light_theme()
    badge_colors = badge_text_colors()
    colors = {
        label: resolve(badge_colors[Tone(tone or Tone.NEUTRAL)], variables)
        for label, tone in tones.items()
    }

    for label, tone in tones.items():
        if label.strip().lower() in NO_ACTION_LABELS and tone != Tone.NEUTRAL:
            raise DashboardSpecError(
                f"pill {label} calls for no action; give it the neutral tone"
            )

        if is_gray(colors[label]) and tone != Tone.NEUTRAL:
            raise DashboardSpecError(
                f"pill {label} renders in fallback gray; give it the neutral tone if it calls for no action, "
                "or a tone with a color of its own"
            )

        if is_red(colors[label]) and tone != Tone.CRITICAL:
            raise DashboardSpecError(
                f"pill {label} renders red, which only errors and failures may"
            )

    action = [
        label
        for label, tone in tones.items()
        if tone not in {Tone.NEUTRAL, Tone.CRITICAL}
    ]

    for shown in page_labels(dashboard, action):
        ordered = sorted(shown)

        for index, first in enumerate(ordered):
            for second in ordered[index + 1 :]:
                if distance(colors[first], colors[second]) < MIN_DISTANCE:
                    raise DashboardSpecError(
                        f"pills {first} and {second} render in one color on the same page"
                    )
