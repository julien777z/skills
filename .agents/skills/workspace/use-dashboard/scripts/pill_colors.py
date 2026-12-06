import colorsys
import re
from collections.abc import Iterator
from json import dumps
from pathlib import Path
from typing import Final

from scripts.checks import DashboardSpecError, objects
from scripts.models import JsonObject, JsonValue, Tone

STYLESHEET: Final[Path] = (
    Path(__file__).resolve().parent.parent / "resources" / "web" / "src" / "index.css"
)
TONE_MODULE: Final[Path] = STYLESHEET.parent / "lib" / "tones.ts"
CHANGE_TONE: Final[re.Pattern[str]] = re.compile(r"CHANGE_TONES[^{]*\{([^}]*)\}")
CHANGE_ENTRY: Final[re.Pattern[str]] = re.compile(r"(\w+):\s*\"(\w+)\"")
BLUE_HUES: Final[tuple[float, float]] = (185 / 360, 250 / 360)
TONE_COLORS: Final[dict[Tone, str]] = {
    Tone.CRITICAL: "destructive",
    Tone.WARNING: "warning",
    Tone.GOOD: "success",
    Tone.ACCENT: "info",
    Tone.DONE: "done",
    Tone.NEUTRAL: "secondary-foreground",
} | {
    tone: f"tone-{tone.value}"
    for tone in Tone
    if tone.value not in {"critical", "warning", "good", "accent", "done", "neutral"}
}
UNTONED_COLOR: Final[str] = "secondary-foreground"
VARIABLE: Final[re.Pattern[str]] = re.compile(r"--([\w-]+):\s*([^;]+);")
MIN_SATURATION: Final[float] = 0.2
MIN_DISTANCE: Final[float] = 0.15
MIN_CONTRAST: Final[float] = 4.5
NEON_SATURATION: Final[float] = 0.85
NEON_DARK_LIGHTNESS: Final[float] = 0.5
PILL_TINT: Final[float] = 0.15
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


def themes() -> list[dict[str, str]]:
    """Return each theme's custom properties, light first, every later block overriding the light one."""

    text = STYLESHEET.read_text(encoding="utf-8")
    blocks = [
        dict(VARIABLE.findall(block.split("}", 1)[0])) for block in text.split("{")[1:]
    ]
    light = next(block for block in blocks if "tone-sky" in block)

    return [light] + [
        light | block for block in blocks if block is not light and "tone-sky" in block
    ]


def resolve(name: str, variables: dict[str, str]) -> HSL:
    """Return the HSL a custom property renders as, following var() references."""

    value = variables[name].strip()

    while value.startswith("var("):
        value = variables[value[6:-1].strip()].strip()

    hue, saturation, lightness = (float(part.rstrip("%")) for part in value.split())

    return hue / 360, saturation / 100, lightness / 100


def rendered(tone: str | None, variables: dict[str, str]) -> HSL:
    """Return the HSL a pill's text renders in for its tone, or the untoned badge color without one."""

    return resolve(TONE_COLORS[Tone(tone)] if tone else UNTONED_COLOR, variables)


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


def luminance(rgb: tuple[float, float, float]) -> float:
    """Return the relative luminance of an sRGB color."""

    red, green, blue = (
        value / 12.92 if value <= 0.03928 else ((value + 0.055) / 1.055) ** 2.4
        for value in rgb
    )

    return 0.2126 * red + 0.7152 * green + 0.0722 * blue


def pill_contrast(text: HSL, background: HSL) -> float:
    """Return the contrast ratio of a pill's text against its own tinted fill over the page background."""

    hue, saturation, lightness = text
    foreground = colorsys.hls_to_rgb(hue, lightness, saturation)
    hue, saturation, lightness = background
    page = colorsys.hls_to_rgb(hue, lightness, saturation)
    fill = tuple(
        PILL_TINT * ink + (1 - PILL_TINT) * base for ink, base in zip(foreground, page)
    )
    lighter, darker = sorted((luminance(foreground), luminance(fill)), reverse=True)

    return (lighter + 0.05) / (darker + 0.05)


def check_palette() -> None:
    """Require only critical to render red, only neutral gray, the other tones apart from each other, readable,
    and muted rather than neon in the dark theme."""

    action = [tone for tone in Tone if tone not in {Tone.NEUTRAL, Tone.CRITICAL}]

    palettes = themes()

    for variables in palettes:
        for index, first in enumerate(action):
            for second in action[index + 1 :]:
                if (
                    distance(
                        rendered(first.value, variables),
                        rendered(second.value, variables),
                    )
                    < MIN_DISTANCE
                ):
                    raise DashboardSpecError(
                        f"tones {first.value} and {second.value} render too close to tell apart"
                    )

        for tone in Tone:
            color = rendered(tone.value, variables)

            if is_red(color) != (tone is Tone.CRITICAL):
                raise DashboardSpecError(
                    f"tone {tone.value} must render red only when it is critical"
                )

            if tone not in {Tone.NEUTRAL, Tone.ACCENT} and is_gray(color):
                raise DashboardSpecError(
                    f"tone {tone.value} renders gray, which only neutral may"
                )

            if (
                variables is not palettes[0]
                and color[1] > NEON_SATURATION
                and color[2] > NEON_DARK_LIGHTNESS
            ):
                raise DashboardSpecError(
                    f"tone {tone.value} renders neon in the dark theme, at {color[1]:.0%} saturation and "
                    f"{color[2]:.0%} lightness; keep category tones muted, at most {NEON_SATURATION:.0%} "
                    f"saturation above {NEON_DARK_LIGHTNESS:.0%} lightness"
                )

            contrast = pill_contrast(color, resolve("background", variables))

            if tone is not Tone.NEUTRAL and contrast < MIN_CONTRAST:
                raise DashboardSpecError(
                    f"tone {tone.value} pill text has contrast {contrast:.2f}, below {MIN_CONTRAST}"
                )

    check_change_tones()


def change_tones() -> dict[str, Tone]:
    """Return the tone each diagram and change state renders in, read from the page's tone module."""

    block = CHANGE_TONE.search(TONE_MODULE.read_text(encoding="utf-8"))

    if not block:
        raise DashboardSpecError(f"{TONE_MODULE.name} does not define CHANGE_TONES")

    return {state: Tone(tone) for state, tone in CHANGE_ENTRY.findall(block.group(1))}


def check_change_tones() -> None:
    """Require added to render green, changed blue, removed red and unchanged neutral, with yellow left to warnings."""

    tones = change_tones()

    if set(tones) != {"added", "changed", "removed", "unchanged"}:
        raise DashboardSpecError(
            f"CHANGE_TONES must map added, changed, removed and unchanged, not {sorted(tones)}"
        )

    expected = {"added": Tone.GOOD, "removed": Tone.CRITICAL, "unchanged": Tone.NEUTRAL}

    for state, tone in expected.items():
        if tones[state] is not tone:
            raise DashboardSpecError(
                f"diagram state {state} must render {tone.value}, not {tones[state].value}"
            )

    if tones["changed"] in (Tone.WARNING, Tone.CRITICAL, Tone.YELLOW):
        raise DashboardSpecError(
            f"diagram state changed must render blue, not {tones['changed'].value}"
        )

    for variables in themes():
        colors = {
            state: rendered(tones[state].value, variables)
            for state in ("added", "changed", "removed")
        }

        if not is_red(colors["removed"]):
            raise DashboardSpecError("diagram state removed must render red")

        for state in ("added", "changed"):
            if is_gray(colors[state]) or is_red(colors[state]):
                raise DashboardSpecError(
                    f"diagram state {state} renders {'gray' if is_gray(colors[state]) else 'red'}"
                )

        if not BLUE_HUES[0] <= colors["changed"][0] < BLUE_HUES[1]:
            raise DashboardSpecError("diagram state changed must render blue")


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

    check_palette()
    check_label_tones(dashboard)
    check_pill_lengths(dashboard)

    pills = objects(dashboard.get("pills"))
    tones = {str(pill["label"]): pill.get("tone") for pill in pills}
    variables = themes()[0]
    colors = {label: rendered(tone, variables) for label, tone in tones.items()}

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
