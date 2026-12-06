from typing import NotRequired, TypedDict


class LayoutProblem(TypedDict):
    """One layout problem the browser probe found on a page, with the measurements it reports."""

    kind: str
    where: str
    height: NotRequired[int]
    median: NotRequired[int]
    max: NotRequired[int]
    by: NotRequired[int]
    box: NotRequired[str]
    expected: NotRequired[str]


class BadgeColor(TypedDict):
    """The color a badge's label renders in."""

    label: str
    color: str


class DiagramPart(TypedDict):
    """The color one diagram shape or legend swatch renders its change state in."""

    state: str
    color: str


class DiagramColors(TypedDict):
    """The colors a diagram's shapes and its legend render in."""

    diagram: str
    parts: list[DiagramPart]
    legend: list[DiagramPart]


class PageProbe(TypedDict):
    """What the browser probe measured on one page at one width."""

    width: int
    page: str
    screenshot: str
    colors: list[BadgeColor]
    diagrams: list[DiagramColors]
    undrawn: list[str]
    problems: list[LayoutProblem]
