#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
INSTALLER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly INSTALLER_CHECKOUT="$REPO_ROOT"
readonly SKILL_RESOURCE="$INSTALLER_DIR/resources/skills.sh"
readonly PATH_HELPER="$INSTALLER_DIR/resources/path_key.py"
readonly SKILLS_REMOTE='https://github.com/julien777z/skills.git'
readonly GENERATED_DIRNAME='.agents/.auto_generated'
reexecuted=0
CHECK_ONLY=0
LOCAL_ONLY=0
APPROVE_OWNED_HOOKS=0
INSTALL_DRIFT=0
PROFILES_ONLY=0
original_arguments=("$@")
REGISTER_PROFILES=()

while [ "$#" -gt 0 ]; do
  case "$1" in
    --check) CHECK_ONLY=1; LOCAL_ONLY=1 ;;
    --local-only) LOCAL_ONLY=1 ;;
    --approve-owned-hooks) APPROVE_OWNED_HOOKS=1 ;;
    --profiles-only) PROFILES_ONLY=1; LOCAL_ONLY=1 ;;
    --register-profile)
      shift
      [ "$#" -gt 0 ] || { echo "--register-profile requires provider=/absolute/path" >&2; exit 1; }
      REGISTER_PROFILES+=("$1")
      ;;
    *) echo "Unknown installer option: $1" >&2; exit 1 ;;
  esac
  shift
done

if IFS= read -r -u 9 reexec_root 2>/dev/null && [ "$reexec_root" = "$REPO_ROOT" ]; then
  reexecuted=1
fi

is_skills_remote() {
  case "$1" in
    "$SKILLS_REMOTE"|https://github.com/julien777z/skills|git@github.com:julien777z/skills.git|git@github.com:julien777z/skills)
      return 0 ;;
    *) return 1 ;;
  esac
}

source_git() {
  if [ -n "${CLOUD_HOME:-}" ] && [ "$(id -u)" -ne 0 ]; then
    run_as_cloud_user git "$@"
  else
    git -c safe.directory='*' "$@"
  fi
}

# A refresh overlay writes `skills-overlay` into its own Git directory once it is complete.
overlay_marker() {
  local git_dir

  git_dir="$(source_git -C "$1" rev-parse --absolute-git-dir 2>/dev/null)" || return 1

  [ -f "$git_dir/skills-overlay" ] && printf '%s\n' "$git_dir/skills-overlay"
}

# Every linked worktree of a checkout, an overlay included, stands for its main checkout.
main_checkout_of() {
  local common_dir

  common_dir="$(source_git -C "$1" rev-parse --git-common-dir 2>/dev/null)" || {
    printf '%s\n' "$1"

    return
  }

  case "$common_dir" in
    /*) ;;
    *) common_dir="$1/$common_dir" ;;
  esac

  case "$common_dir" in
    */.git) (cd "${common_dir%/.git}" 2>/dev/null && pwd) || printf '%s\n' "$1" ;;
    *) printf '%s\n' "$1" ;;
  esac
}

newest_overlay() {
  local worktree marker newest="" newest_marker=""

  while IFS= read -r worktree; do
    marker="$(overlay_marker "$worktree")" || continue

    if [ -z "$newest_marker" ] || [ "$marker" -nt "$newest_marker" ]; then
      newest="$worktree"
      newest_marker="$marker"
    fi
  done < <(source_git -C "$1" worktree list --porcelain 2>/dev/null | sed -n 's/^worktree //p')

  printf '%s\n' "$newest"
}

if [[ "$REPO_ROOT" == */.local/share/agent-skills ]]; then
  CLOUD_HOME="${REPO_ROOT%/.local/share/agent-skills}"
  CLOUD_CLAUDE_HOME=""

  if [ -n "${SKILLS_CLOUD_HOME:-}" ] && [ "$SKILLS_CLOUD_HOME" != "$CLOUD_HOME" ]; then
    echo "Cloud setup clone is outside SKILLS_CLOUD_HOME: $REPO_ROOT" >&2
    exit 1
  fi

  [ -d "$REPO_ROOT/.git" ] || { echo "Missing skills setup clone: $REPO_ROOT" >&2; exit 1; }

  run_as_cloud_user() {
    if [ "$(id -u)" -eq 0 ]; then
      local owner

      owner="$(stat -c %U "$CLOUD_HOME")"

      if [ "$owner" != root ]; then
        runuser -u "$owner" -- env HOME="$CLOUD_HOME" "$@"

        return
      fi
    fi

    env HOME="$CLOUD_HOME" "$@"
  }

  is_skills_checkout() {
    local remote

    if [ "$(id -u)" -eq 0 ]; then
      # Attached Claude checkouts belong to the session user, not the setup-clone owner.
      remote="$(git -c "safe.directory=$1" -C "$1" remote get-url origin 2>/dev/null || true)"
    else
      remote="$(run_as_cloud_user git -C "$1" remote get-url origin 2>/dev/null || true)"
    fi

    is_skills_remote "$remote"
  }

  is_skills_checkout "$REPO_ROOT" || { echo "Setup clone is not the skills repository: $REPO_ROOT" >&2; exit 1; }

  if [ "$reexecuted" -eq 0 ] && [ "$LOCAL_ONLY" -eq 0 ]; then
    if [ -n "$(run_as_cloud_user git -C "$REPO_ROOT" status --porcelain)" ]; then
      echo "Skills setup clone has local edits; refusing to overwrite them: $REPO_ROOT" >&2
      exit 1
    fi

    cloud_branch="$(run_as_cloud_user git -C "$REPO_ROOT" symbolic-ref --quiet --short HEAD)" || {
      echo "Skills setup clone must be on a branch: $REPO_ROOT" >&2
      exit 1
    }

    installer_blob="$(run_as_cloud_user git -C "$REPO_ROOT" rev-parse HEAD:bootstrap/install.sh)"

    # Claude's proxy may configure a CA bundle under /root that the clone owner cannot read.
    fetch_env=()
    ca_bundle="${GIT_SSL_CAINFO:-$(git config --get-urlmatch http.sslCAInfo "$SKILLS_REMOTE" || true)}"
    ca_bundle="${ca_bundle:-${SSL_CERT_FILE:-}}"

    if [ "$(id -u)" -eq 0 ] && [ -n "$ca_bundle" ] && [ -r "$ca_bundle" ]; then
      if ! run_as_cloud_user test -r "$ca_bundle"; then
        staged_ca="$(mktemp)"
        trap 'rm -f "$staged_ca"' EXIT
        install -m 0644 "$ca_bundle" "$staged_ca"
        ca_bundle="$staged_ca"
      fi
      fetch_env=(GIT_SSL_CAINFO="$ca_bundle" SSL_CERT_FILE="$ca_bundle")
    fi

    run_as_cloud_user env ${fetch_env[@]+"${fetch_env[@]}"} git -C "$REPO_ROOT" fetch origin "$cloud_branch"
    run_as_cloud_user git -C "$REPO_ROOT" merge --ff-only "origin/$cloud_branch"

    if [ "$installer_blob" != "$(run_as_cloud_user git -C "$REPO_ROOT" rev-parse HEAD:bootstrap/install.sh)" ]; then
      if [ -n "${staged_ca:-}" ]; then
        rm -f "$staged_ca"
        trap - EXIT
      fi

      reexec_marker="$(mktemp)"
      printf '%s\n' "$REPO_ROOT" > "$reexec_marker"

      exec 9<"$reexec_marker"
      rm -f "$reexec_marker"

      exec bash "$REPO_ROOT/bootstrap/install.sh" ${original_arguments[@]+"${original_arguments[@]}"}
    fi
  fi

  source_checkout="$REPO_ROOT"
  search_roots=("$CLOUD_HOME")
  declare -A seen_checkouts=()

  current_checkout="$(git -c safe.directory='*' -C "$PWD" rev-parse --show-toplevel 2>/dev/null || true)"

  if [ -n "$current_checkout" ]; then
    current_checkout="$(main_checkout_of "$current_checkout")"
  fi

  if [ -n "$current_checkout" ] && [ "$current_checkout" != "$REPO_ROOT" ] && is_skills_checkout "$current_checkout"; then
    seen_checkouts["$current_checkout"]=1
    source_checkout="$current_checkout"
  fi

  if [ "$PWD" != "$CLOUD_HOME" ]; then
    search_roots+=("$PWD")
  fi

  if [ "$CLOUD_HOME" = /home/claude ] && [ -d /home/user ]; then
    search_roots+=(/home/user)
  fi

  for search_root in "${search_roots[@]}"; do
    while IFS= read -r git_marker; do
      candidate="$(main_checkout_of "$(dirname "$git_marker")")"

      [ "$candidate" = "$REPO_ROOT" ] && continue
      [ -z "${seen_checkouts[$candidate]:-}" ] || continue
      seen_checkouts["$candidate"]=1

      if is_skills_checkout "$candidate"; then
        if [ "$source_checkout" != "$REPO_ROOT" ]; then
          echo "Multiple attached skills checkouts found; choose one before installing." >&2
          exit 1
        fi

        source_checkout="$candidate"
      fi
    done < <(find "$search_root" -mindepth 1 -maxdepth 4 -name .git \( -type d -o -type f \) -print)
  done

  REPO_ROOT="$source_checkout"
fi

source_checkout="$REPO_ROOT"
overlay_root="$(newest_overlay "$source_checkout")"

if [ -n "$overlay_root" ]; then
  echo "Using the refresh overlay $overlay_root; update-skills rebuilds it from the latest default branch."
  REPO_ROOT="$overlay_root"

  if [ "$LOCAL_ONLY" -eq 0 ] && ! python3 -B "$REPO_ROOT/.agents/skills/authoring/skill-pass/scripts/validate_sources.py" mirror \
    --root "$REPO_ROOT" --output-dir "$GENERATED_DIRNAME"; then
    echo "Could not regenerate the provider mirrors in $REPO_ROOT; no links were changed." >&2
    exit 1
  fi
fi

profile_delegate=0
if [ -n "${CLOUD_HOME:-}" ] && [ "$(id -u)" -eq 0 ] && [ "$(stat -c %u "$CLOUD_HOME")" -ne 0 ]; then
  profile_delegate=1
fi

if [ "$CHECK_ONLY" -eq 0 ] && [ -n "${REGISTER_PROFILES[0]:-}" ]; then
  registration_python=(python3)
  if [ "$profile_delegate" -eq 1 ]; then
    registration_python=(run_as_cloud_user python3)
  fi

  if ! "${registration_python[@]}" -c 'import sys; sys.exit(sys.version_info < (3, 12))'; then
    echo "Registering a shared skills profile requires Python 3.12 or newer." >&2
    exit 1
  fi
fi

if [ "$CHECK_ONLY" -eq 0 ] && [ "$profile_delegate" -eq 0 ] && [ -n "${REGISTER_PROFILES[0]:-}" ]; then
  lock_script="$REPO_ROOT/.agents/skills/workspace/agent-lock/resources/main.py"

  if ! python3 -c 'import json, sys; sys.exit(json.load(open(sys.argv[1])).get("key") != "skills-install")' \
    "${AGENT_LOCK_RECEIPT:-}" 2>/dev/null ||
    ! python3 -B "$lock_script" check --receipt "$AGENT_LOCK_RECEIPT" >/dev/null 2>&1; then
    lock_directory="$(mktemp -d)"
    trap 'rm -f "$lock_directory/receipt.json"; rmdir "$lock_directory"' EXIT
    python3 -B "$lock_script" consume skills-install \
      --owner "installer-$$" --activity 'Register shared skills profiles' \
      --receipt "$lock_directory/receipt.json" -- \
      bash "$INSTALLER_CHECKOUT/bootstrap/install.sh" --local-only ${original_arguments[@]+"${original_arguments[@]}"}
    exit
  fi
fi

CANONICAL_SKILLS="$REPO_ROOT/.agents/skills"
CANONICAL_AGENTS="$REPO_ROOT/.agents/agents"
CANONICAL_RULES="$REPO_ROOT/.agents/rules"
CANONICAL_GLOBAL="$REPO_ROOT/.agents/global.md"

if [ ! -f "$CANONICAL_GLOBAL" ]; then
  echo "Canonical global rules must be a file: $CANONICAL_GLOBAL" >&2
  exit 1
fi

CANONICAL_RESOURCES="$REPO_ROOT/.agents/resources"
CANONICAL_HOOKS="$REPO_ROOT/.agents/hooks"
SETTINGS_RECONCILER="$INSTALLER_DIR/resources/reconcile_settings.py"
# Records the settings the installer merged into each root, so a later run can remove its own.
readonly SETTINGS_RECORD_NAME=.skills-installer-settings.json
GENERATED_ROOT="$REPO_ROOT/$GENERATED_DIRNAME"
PROVIDERS=(claude codex cursor)
found_root=0
hook_python=0
hook_python_warned=0
TARGET_HOMES=("$HOME")

if python3 -c 'import sys; sys.exit(sys.version_info < (3, 11))' 2>/dev/null; then
  hook_python=1
fi

if [ -n "${CLOUD_HOME:-}" ]; then
  TARGET_HOMES=("$CLOUD_HOME")

  if [ ! -d "$CLOUD_HOME/.codex" ]; then
    CLOUD_CLAUDE_HOME="$CLOUD_HOME"
  fi

  if [ -n "$CLOUD_CLAUDE_HOME" ] && [ "$(id -u)" -eq 0 ] && [ "$CLOUD_HOME" != "$HOME" ]; then
    # Claude starts as root, though its setup checkout belongs to the claude user.
    TARGET_HOMES+=("$HOME")
  fi
fi

check_link() {
  local link="$1" resolved old_root old_remote

  [ -e "$link" ] || [ -L "$link" ] || return 0

  if [ ! -L "$link" ]; then
    echo "conflict: $link is a real file or directory" >&2
    return 1
  fi

  resolved="$(realpath "$link" 2>/dev/null || true)"
  [ -n "$resolved" ] || resolved="$(readlink "$link")"

  case "$resolved" in
    "$REPO_ROOT"/*) return 0 ;;
  esac

  old_root="$(git -c safe.directory='*' -C "$(dirname "$resolved")" rev-parse --show-toplevel 2>/dev/null || true)"
  old_remote="$(git -c safe.directory='*' -C "$old_root" remote get-url origin 2>/dev/null || true)"

  if is_skills_remote "$old_remote"; then
    case "$resolved" in
      "$old_root"/.agents/*|"$old_root"/bootstrap/*) return 0 ;;
    esac
  fi

  echo "conflict: $link points outside $REPO_ROOT" >&2
  return 1
}

check_directory() {
  local directory="$1"

  while [ "$directory" != / ] && [ "$directory" != . ]; do
    if [ -L "$directory" ]; then
      echo "conflict: $directory is a symlink" >&2
      return 1
    fi

    if [ -e "$directory" ] && [ ! -d "$directory" ]; then
      echo "conflict: $directory is not a directory" >&2
      return 1
    fi

    directory="$(dirname "$directory")"
  done
}

physical_path_key() {
  python3 "$PATH_HELPER" "$@"
}

ensure_install_directory() {
  [ -d "$1" ] && return 0

  if [ "$CHECK_ONLY" -eq 1 ]; then
    INSTALL_DRIFT=1
  else
    mkdir -p -- "$1"
  fi
}

install_link() {
  local source="$1" target="$2"
  if [ -L "$target" ] && [ "$(readlink "$target")" = "$source" ]; then
    return 0
  fi

  if [ "$CHECK_ONLY" -eq 1 ]; then
    INSTALL_DRIFT=1
  else
    ln -sfn "$source" "$target"
  fi
}

remove_installed_link() {
  if [ "$CHECK_ONLY" -eq 1 ]; then
    INSTALL_DRIFT=1
  else
    rm -f -- "$1"
  fi
}

reconcile_settings() {
  local action="$1" provider="$2" root="$3" settings=hooks.json
  local settings_options=(--settings-record "$root/$SETTINGS_RECORD_NAME")

  if [ "$provider" = claude ]; then
    settings=settings.json
  elif [ "$provider" = codex ] && [ "$action" = install ] && [ "$APPROVE_OWNED_HOOKS" -eq 1 ]; then
    settings_options+=(--approve-owned-hooks)
  fi

  if [ "$hook_python" -eq 0 ]; then
    if [ "$action" = install ] && [ "$hook_python_warned" -eq 0 ]; then
      echo "python3 3.11 or newer not found; hooks are linked but no hooks or settings were registered." >&2
      hook_python_warned=1
    fi

    return 0
  fi

  python3 -B "$SETTINGS_RECONCILER" "$action" --target "$root/$settings" \
    --source "$GENERATED_ROOT/.$provider/$settings" --hooks-dir "$root/hooks" \
    --startup-installer "$INSTALLER_CHECKOUT/bootstrap/install.sh" ${settings_options[@]+"${settings_options[@]}"}
}

preflight_provider() {
  local provider="$1" root="$2" agent rule resource hook name failed=0

  check_directory "$root/skills" || return 1

  if [ "$provider" = agents ]; then
    return 0
  fi

  reconcile_settings check "$provider" "$root" || return 1
  [ -d "$root" ] || return 0

  check_directory "$root/resources" || failed=1

  if [ -d "$CANONICAL_RESOURCES" ]; then
    for resource in "$CANONICAL_RESOURCES"/*; do
      [ -d "$resource" ] || continue

      name="$(basename "$resource")"

      check_link "$root/resources/$name" || failed=1
    done
  fi

  if [ -d "$CANONICAL_HOOKS" ]; then
    check_directory "$root/hooks" || failed=1

    for hook in "$CANONICAL_HOOKS"/*; do
      [ -d "$hook" ] || continue

      check_link "$root/hooks/$(basename "$hook")" || failed=1
    done
  fi

  if { [ "$provider" = "claude" ] || [ "$provider" = "cursor" ]; } && [ -d "$CANONICAL_AGENTS" ]; then
    check_directory "$root/agents" || failed=1

    for agent in "$CANONICAL_AGENTS"/*.md; do
      [ -f "$agent" ] || continue

      name="$(basename "$agent")"

      check_link "$root/agents/$name" || failed=1
    done
  fi

  if [ -d "$CANONICAL_RULES" ]; then
    check_directory "$root/rules" || failed=1

    for rule in "$CANONICAL_RULES"/*.md; do
      [ -f "$rule" ] || continue

      name="$(basename "$rule")"

      if [ "$provider" = "cursor" ]; then
        name="${name%.md}.mdc"
      fi

      check_link "$root/rules/$name" || failed=1
    done
  fi

  if [ "$provider" = "claude" ] || [ "$provider" = "cursor" ]; then
    check_directory "$root/rules" || failed=1

    name="global.md"
    if [ "$provider" = "cursor" ]; then
      name="global.mdc"
    fi

    check_link "$root/rules/$name" || failed=1
  fi

  if [ "$provider" = "codex" ] && { [ -e "$root/AGENTS.md" ] || [ -L "$root/AGENTS.md" ]; }; then
    check_link "$root/AGENTS.md" || failed=1
  fi

  [ "$failed" -eq 0 ]
}

link_source() {
  local provider="$1" kind="$2" name="$3" canonical="$4"
  local mirror="$GENERATED_ROOT/.$provider/$kind/$name"

  if [ -e "$mirror" ]; then
    printf '%s\n' "$mirror"
  else
    printf '%s\n' "$canonical"
  fi
}

source "$SKILL_RESOURCE"

run_skill_operation() {
  if [ "${CLOUD_SKILL_OWNER:-0}" -eq 1 ]; then
    run_as_cloud_user bash -eu -c 'source "$1"; shift; "$@"' \
      skills-installer "$SKILL_RESOURCE" "$@"
  else
    "$@"
  fi
}

skill_contract() {
  local provider="$1" root="$2" comparison_only="$3" skill name source owned
  local sources=()

  if [ "$provider" = claude ]; then
    for owned in $CLAUDE_OWNED_SKILLS; do
      printf 'protected:%s\n' "$owned"
    done
  fi

  for skill in ${CANONICAL_CATALOG[@]+"${CANONICAL_CATALOG[@]}"}; do
    name="${skill##*/}"

    if protected_skill "$provider" "$name" "$root" "$PATH_HELPER"; then
      echo "conflict: canonical skill $name occupies a protected namespace for $provider" >&2
      return 1
    fi

    source="$(link_source "$provider" skills "$name" "$skill")"
    sources+=("$source")
    printf '%s\n' "$source"
  done

  if [ "$comparison_only" -eq 1 ]; then
    return 0
  fi

  run_skill_operation preflight_skill_reconciliation "$root/skills" ${sources[@]+"${sources[@]}"}
}

reconcile_skills() {
  local provider="$1" root="$2" skill name
  local links=()

  for skill in ${CANONICAL_CATALOG[@]+"${CANONICAL_CATALOG[@]}"}; do
    name="${skill##*/}"
    links+=("$name" "$(link_source "$provider" skills "$name" "$skill")")
    skills=$((skills + 1))
  done

  local status=0
  run_skill_operation reconcile_skill_links "$provider" "$root" "$PATH_HELPER" "$CHECK_ONLY" ${links[@]+"${links[@]}"} || status=$?
  case "$status" in
    0) ;;
    3) INSTALL_DRIFT=1 ;;
    *) return "$status" ;;
  esac
}

prune_links() {
  local dir="$1" link target old_root relative

  for link in "$dir"/*; do
    [ -L "$link" ] || continue

    target="$(readlink "$link")"

    case "$target" in
      "$REPO_ROOT"/*) [ -e "$link" ] || remove_installed_link "$link" ;;
      *)
        check_link "$link" >/dev/null 2>&1 || continue

        old_root="$(git -c safe.directory='*' -C "$(dirname "$target")" rev-parse --show-toplevel 2>/dev/null || true)"

        [ -n "$old_root" ] || continue

        relative="${target#"$old_root"/}"

        [ -e "$REPO_ROOT/$relative" ] || remove_installed_link "$link"
        ;;
    esac
  done
}

install_provider() {
  local provider="$1" root="$2" skill agent rule resource hook name skills=0 agents=0 rules=0 resources=0 hooks=0

  [ -d "$root" ] || return 0

  found_root=1

  if [ "${SKIP_SKILLS:-0}" -eq 0 ]; then
    reconcile_skills "$provider" "$root"
  fi

  if [ "$provider" = agents ]; then
    echo "$root: $skills skills linked"

    return
  fi

  if [ -d "$CANONICAL_RESOURCES" ]; then
    ensure_install_directory "$root/resources"

    for resource in "$CANONICAL_RESOURCES"/*; do
      [ -d "$resource" ] || continue

      name="$(basename "$resource")"

      install_link "$resource" "$root/resources/$name"
      resources=$((resources + 1))
    done

  fi

  prune_links "$root/resources"

  if [ -d "$CANONICAL_HOOKS" ]; then
    ensure_install_directory "$root/hooks"

    for hook in "$CANONICAL_HOOKS"/*; do
      [ -d "$hook" ] || continue

      name="$(basename "$hook")"

      install_link "$(link_source "$provider" hooks "$name" "$hook")" "$root/hooks/$name"
      hooks=$((hooks + 1))
    done
  fi

  if [ "$CHECK_ONLY" -eq 1 ]; then
    local status=0
    reconcile_settings status "$provider" "$root" || status=$?
    case "$status" in
      0) ;;
      3) INSTALL_DRIFT=1 ;;
      *) return "$status" ;;
    esac
  else
    reconcile_settings install "$provider" "$root"
  fi
  prune_links "$root/hooks"

  if { [ "$provider" = "claude" ] || [ "$provider" = "cursor" ]; } && [ -d "$CANONICAL_AGENTS" ]; then
    ensure_install_directory "$root/agents"

    for agent in "$CANONICAL_AGENTS"/*.md; do
      [ -f "$agent" ] || continue

      name="$(basename "$agent")"

      install_link "$(link_source "$provider" agents "$name" "$agent")" "$root/agents/$name"
      agents=$((agents + 1))
    done

    prune_links "$root/agents"
  fi

  if [ -d "$CANONICAL_RULES" ]; then
    ensure_install_directory "$root/rules"

    for rule in "$CANONICAL_RULES"/*.md; do
      [ -f "$rule" ] || continue

      name="$(basename "$rule")"

      if [ "$provider" = "cursor" ]; then name="${name%.md}.mdc"; fi

      install_link "$(link_source "$provider" rules "$name" "$rule")" "$root/rules/$name"
      rules=$((rules + 1))
    done

    prune_links "$root/rules"
  fi

  if [ "$provider" = "claude" ] || [ "$provider" = "cursor" ]; then
    name="global.md"
    if [ "$provider" = "cursor" ]; then name="global.mdc"; fi

    install_link "$CANONICAL_GLOBAL" "$root/rules/$name"
    rules=$((rules + 1))
  fi

  if [ "$provider" = "codex" ]; then
    install_link "$CANONICAL_GLOBAL" "$root/AGENTS.md"
  fi

  echo "$root: $skills skills, $agents agents, $rules rules, $resources resources, $hooks hooks linked"
}

INSTALL_PROVIDERS=()
INSTALL_ROOTS=()
INSTALL_PROFILE_ROOTS=()

# A root that is another root of the same provider, physically or by linking every entry the
# installer writes into that root's same entry, such as a config dir symlinking skills, rules,
# agents and settings into ~/.claude, is that root.
aliases_install_root() {
  local root="$1" other="$2" entry linked=0

  [ "$(physical_path_key --relationship "$root" "$other")" = same ] && return 0

  for entry in skills rules agents hooks resources settings.json hooks.json AGENTS.md; do
    if [ ! -e "$root/$entry" ] && [ ! -L "$root/$entry" ]; then
      # The provider reads every entry but hooks and resources from its own config dir.
      case "$entry" in
        hooks|resources) continue ;;
      esac

      [ -e "$other/$entry" ] && return 1
      continue
    fi

    [ -L "$root/$entry" ] || return 1
    [ "$(physical_path_key --relationship "$root/$entry" "$other/$entry")" = same ] || return 1
    linked=1
  done

  [ "$linked" -eq 1 ]
}

add_install_root() {
  local provider="$1" root="$2" profile="${3:-0}" index

  for index in "${!INSTALL_ROOTS[@]}"; do
    [ "${INSTALL_PROVIDERS[$index]}" = "$provider" ] || continue

    if [ "${INSTALL_ROOTS[$index]}" = "$root" ] || aliases_install_root "$root" "${INSTALL_ROOTS[$index]}"; then
      if [ "$profile" -eq 1 ]; then
        INSTALL_PROFILE_ROOTS[$index]=1
      fi

      return
    fi

    # A root added earlier that only links into this one gives its place to the real root.
    if aliases_install_root "${INSTALL_ROOTS[$index]}" "$root"; then
      INSTALL_ROOTS[$index]="$root"

      if [ "$profile" -eq 1 ]; then
        INSTALL_PROFILE_ROOTS[$index]=1
      fi

      return
    fi
  done

  INSTALL_PROVIDERS+=("$provider")
  INSTALL_ROOTS+=("$root")
  INSTALL_PROFILE_ROOTS+=("$profile")
}

for target_home in "${TARGET_HOMES[@]}"; do
  for provider in "${PROVIDERS[@]}"; do
    root="$target_home/.$provider"

    [ -d "$root" ] || continue

    add_install_root "$provider" "$root"
  done

  if [ -n "${CLOUD_CLAUDE_HOME:-}" ] && { [ "$target_home" = "$CLOUD_CLAUDE_HOME" ] || [ "$target_home" = "$HOME" ]; }; then
    add_install_root claude "$target_home/.claude"
  fi

  # Codex discovers user skills here even when its runtime home is ephemeral.
  if [ -d "$target_home/.agents" ] || [ -d "$target_home/.codex" ] || { [ -n "${CODEX_HOME:-}" ] && { [ "$target_home" = "$HOME" ] || [ "$target_home" = "${CLOUD_HOME:-}" ]; }; }; then
    add_install_root agents "$target_home/.agents"
  fi
done

if [ -n "${CODEX_HOME:-}" ]; then
  add_install_root codex "$CODEX_HOME"
fi

if [ -n "${CLAUDE_CONFIG_DIR:-}" ]; then
  add_install_root claude "$CLAUDE_CONFIG_DIR"
fi

run_profiles() {
  if [ -n "${CLOUD_HOME:-}" ]; then
    run_as_cloud_user python3 -B "$INSTALLER_DIR/resources/skill_profiles.py" "$CLOUD_HOME" "$@"
  else
    python3 -B "$INSTALLER_DIR/resources/skill_profiles.py" "$HOME" "$@"
  fi
}

run_delegated_profiles() {
  local profile arguments=()

  if [ "$APPROVE_OWNED_HOOKS" -eq 1 ]; then
    arguments+=(--approve-owned-hooks)
  fi

  for profile in ${REGISTER_PROFILES[@]+"${REGISTER_PROFILES[@]}"}; do
    arguments+=(--register-profile "$profile")
  done

  run_as_cloud_user env -u AGENT_LOCK_RECEIPT bash "$INSTALLER_CHECKOUT/bootstrap/install.sh" \
    --profiles-only "$@" ${arguments[@]+"${arguments[@]}"}
}

profile_list="$(run_profiles list ${REGISTER_PROFILES[@]+"${REGISTER_PROFILES[@]}"})"

if [ -z "$profile_list" ]; then
  profile_delegate=0
fi

if [ "$profile_delegate" -eq 1 ]; then
  profile_status=0
  run_delegated_profiles --check || profile_status=$?
  case "$profile_status" in
    0) ;;
    3) INSTALL_DRIFT=1 ;;
    *) exit "$profile_status" ;;
  esac
else
  while IFS=$'\t' read -r profile_provider profile_root; do
    [ -n "$profile_provider" ] || continue
    add_install_root "$profile_provider" "$profile_root" 1
  done <<< "$profile_list"
fi

# Freeze and validate every skills root before writing target skills or configuration.
command -v python3 >/dev/null 2>&1 || { echo "python3 is required to validate installation roots." >&2; exit 1; }

# Validate the source before a failed scan can be mistaken for an empty catalog.
if [ ! -d "$CANONICAL_SKILLS" ] || [ -L "$CANONICAL_SKILLS" ]; then
  echo "Canonical skills must be a directory: $CANONICAL_SKILLS" >&2
  exit 1
fi

catalog_listing="$(mktemp)"

if ! find "$CANONICAL_SKILLS" -type d \( -exec test -e '{}/SKILL.md' \; -o -exec test -L '{}/SKILL.md' \; \) \
  -print0 -prune > "$catalog_listing"; then
  rm -f -- "$catalog_listing"
  echo "Could not enumerate canonical skills; no targets were changed." >&2
  exit 1
fi

CANONICAL_CATALOG=()

while IFS= read -r -d '' skill; do
  name="${skill##*/}"

  if [ ! -f "$skill/SKILL.md" ] || [[ ! "$name" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]; then
    rm -f -- "$catalog_listing"
    echo "Invalid canonical skill: $skill" >&2
    exit 1
  fi

  for previous_skill in ${CANONICAL_CATALOG[@]+"${CANONICAL_CATALOG[@]}"}; do
    if [ "${previous_skill##*/}" = "$name" ]; then
      rm -f -- "$catalog_listing"
      echo "Duplicate canonical skill name: $name" >&2
      exit 1
    fi
  done

  CANONICAL_CATALOG+=("$skill")
done < "$catalog_listing"

rm -f -- "$catalog_listing"

SKILL_ROOTS=()
SKILL_CONTRACTS=()
SKIP_SKILL_ROOTS=()
CLOUD_SKILL_OWNERS=()
SOURCE_ROOTS=("$INSTALLER_CHECKOUT" "$(main_checkout_of "$INSTALLER_CHECKOUT")"
  "$source_checkout" "$(main_checkout_of "$source_checkout")" "$REPO_ROOT")

for index in "${!INSTALL_ROOTS[@]}"; do
  root="${INSTALL_ROOTS[$index]}"
  provider="${INSTALL_PROVIDERS[$index]}"
  comparison_only=0

  if [ "$PROFILES_ONLY" -eq 1 ] && [ "${INSTALL_PROFILE_ROOTS[$index]}" -eq 0 ]; then
    comparison_only=1
  else
    check_directory "$root/skills" || exit 1
  fi

  skills_root="$root/skills"
  SKIP_SKILL_ROOTS+=(0)
  CLOUD_SKILL_OWNERS+=(0)

  for source_root in "${SOURCE_ROOTS[@]}"; do
    relationship="$(physical_path_key --relationship "$root" "$source_root")"

    case "$relationship" in
      same|contains) echo "conflict: installation root contains installation source: $root" >&2; exit 1 ;;
      inside) echo "conflict: installation root is inside installation source: $root" >&2; exit 1 ;;
    esac
  done

  if [ -n "${CLOUD_HOME:-}" ] && [ "$(id -u)" -eq 0 ]; then
    relationship="$(physical_path_key --relationship "$CLOUD_HOME" "$root")"

    case "$relationship" in
      same|contains) CLOUD_SKILL_OWNERS[$index]=1 ;;
    esac
  fi

  contract="$(CLOUD_SKILL_OWNER="${CLOUD_SKILL_OWNERS[$index]}" skill_contract "$provider" "$root" "$comparison_only")" || exit 1

  for previous in "${!SKILL_ROOTS[@]}"; do
    other="${SKILL_ROOTS[$previous]}"
    relationship="$(physical_path_key --relationship "$skills_root" "$other")"

    if [ "$relationship" = same ]; then
      if [ "$contract" != "${SKILL_CONTRACTS[$previous]}" ]; then
        echo "conflict: incompatible skills contracts for $skills_root" >&2
        exit 1
      fi

      if [ "$PROFILES_ONLY" -eq 0 ] || [ "${INSTALL_PROFILE_ROOTS[$previous]}" -eq 1 ]; then
        SKIP_SKILL_ROOTS[$index]=1
      fi
    elif [ "$relationship" != disjoint ]; then
      echo "conflict: nested skills roots: $other and $skills_root" >&2
      exit 1
    fi
  done

  SKILL_ROOTS+=("$skills_root")
  SKILL_CONTRACTS+=("$contract")
  INSTALL_ROOTS[$index]="$root"
done

preflight_ok=1

for index in "${!INSTALL_ROOTS[@]}"; do
  [ "$PROFILES_ONLY" -eq 0 ] || [ "${INSTALL_PROFILE_ROOTS[$index]}" -eq 1 ] || continue

  if [ "$APPROVE_OWNED_HOOKS" -eq 1 ] && [ "$CHECK_ONLY" -eq 0 ] &&
    [ "${INSTALL_PROVIDERS[$index]}" = codex ] &&
    { [ "$hook_python" -eq 0 ] || ! command -v codex >/dev/null 2>&1; }; then
    echo "Approving shared Codex hooks requires the Codex CLI and Python 3.11 or newer." >&2
    preflight_ok=0
  fi

  preflight_provider "${INSTALL_PROVIDERS[$index]}" "${INSTALL_ROOTS[$index]}" || preflight_ok=0
done

if [ "$preflight_ok" -eq 0 ]; then
  echo "Resolve the listed conflicts before installing; no links, hook registrations or settings were changed." >&2
  exit 1
fi

for index in "${!INSTALL_ROOTS[@]}"; do
  [ "$PROFILES_ONLY" -eq 0 ] || [ "${INSTALL_PROFILE_ROOTS[$index]}" -eq 1 ] || continue

  root="${INSTALL_ROOTS[$index]}"

  if [ "$CHECK_ONLY" -eq 1 ]; then
    ensure_install_directory "$root"
  elif [ "${CLOUD_SKILL_OWNERS[$index]}" -eq 1 ]; then
    run_as_cloud_user mkdir -p -- "$root"
  else
    mkdir -p -- "$root"
  fi

  CLOUD_SKILL_OWNER="${CLOUD_SKILL_OWNERS[$index]}" SKIP_SKILLS="${SKIP_SKILL_ROOTS[$index]}" \
    install_provider "${INSTALL_PROVIDERS[$index]}" "$root"
done

if [ "$CHECK_ONLY" -eq 1 ]; then
  [ "$INSTALL_DRIFT" -eq 0 ] && exit 0
  exit 3
fi

if [ "$profile_delegate" -eq 1 ]; then
  run_delegated_profiles
elif [ -n "${REGISTER_PROFILES[0]:-}" ]; then
  run_profiles register "${REGISTER_PROFILES[@]}"
fi

if [ "$found_root" -eq 0 ]; then
  echo "No user-level agent root found (looked for .claude, .codex, .cursor); nothing linked."
else
  echo "Installed skills from $REPO_ROOT"
fi

if [ "${CLOUD_HOME:-}" = /home/claude ] && [ "$LOCAL_ONLY" -eq 0 ]; then
  bash "$INSTALLER_DIR/resources/install_pass_cli.sh"
fi
