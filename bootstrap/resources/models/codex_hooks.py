from typing import TypedDict


class ListedHookApproval(TypedDict):
    """The approval fields for a selected native hook."""

    key: str
    currentHash: str
    trustStatus: str


class HookTrust(TypedDict):
    """Approval of a native registration hash."""

    trusted_hash: str
