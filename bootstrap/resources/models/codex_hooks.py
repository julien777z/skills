from typing import NotRequired, TypedDict

class ListedHookApproval(TypedDict):
    """The approval fields for a selected native hook."""

    key: str
    currentHash: str
    trustStatus: str
    command: str | None
    matcher: str

class HookTrust(TypedDict):
    """Approval of a native registration hash."""

    trusted_hash: str


class ClientInfo(TypedDict):
    """The app-server client's identity."""

    name: str
    version: str

class Initialize(TypedDict):
    """App-server initialization parameters."""

    clientInfo: ClientInfo

class ListHooks(TypedDict):
    """Workspaces whose active hooks the app server lists."""

    cwds: list[str]

class ReadConfiguration(TypedDict):
    """Select the layer information returned by the configuration read."""

    includeLayers: bool


class ConfigurationEdit(TypedDict):
    """An update to the native hook trust store."""

    keyPath: str
    value: dict[str, object]
    mergeStrategy: str

class EditConfiguration(TypedDict):
    """Parameters for an app-server configuration write."""

    edits: list[ConfigurationEdit]
    reloadUserConfig: bool
    expectedVersion: NotRequired[str]


class AppServerRequest(TypedDict):
    """A JSON-lines request sent to the app server."""

    id: int
    method: str
    params: Initialize | ListHooks | EditConfiguration | ReadConfiguration
