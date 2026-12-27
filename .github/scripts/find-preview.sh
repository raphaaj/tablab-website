#!/usr/bin/env bash
# Waits for the Vercel preview of a commit and writes its URL to the `url` output of the step.
# Needs GH_TOKEN, GITHUB_REPOSITORY and COMMIT_SHA.
set -euo pipefail

: "${GITHUB_REPOSITORY:?}" "${COMMIT_SHA:?}"
timeout_seconds="${PREVIEW_TIMEOUT_SECONDS:-600}"
interval_seconds="${PREVIEW_INTERVAL_SECONDS:-10}"

# The URL of the newest deployment of this exact commit, once it is ready.
preview_url() {
  local ids id url
  # The bypass secret is sent to this URL, so only deployments made by Vercel count.
  # A failed `gh api` prints the error where the result would be, so each call is checked.
  ids="$(gh api "repos/$GITHUB_REPOSITORY/deployments?sha=$COMMIT_SHA&environment=Preview" \
    --jq '.[] | select(.creator.login == "vercel[bot]") | .id')" || return
  for id in $ids; do
    url="$(gh api "repos/$GITHUB_REPOSITORY/deployments/$id/statuses" \
      --jq '.[0] | select(.state == "success") | .environment_url')" || return
    if [ -n "$url" ]; then
      echo "$url"
      return
    fi
  done
}

# The state of the build that Vercel reports on the commit: pending, success, failure or error.
build_state() {
  gh api "repos/$GITHUB_REPOSITORY/commits/$COMMIT_SHA/status" \
    --jq '.statuses[] | select(.context == "Vercel") | .state'
}

while true; do
  # A failed request to GitHub shows its error in the log, and the next round tries again.
  url="$(preview_url || true)"
  if [ -n "$url" ]; then
    echo "Testing $url"
    echo "url=$url" >> "${GITHUB_OUTPUT:-/dev/null}"
    exit 0
  fi

  state="$(build_state || true)"
  if [ "$state" = failure ] || [ "$state" = error ]; then
    echo "::error::Vercel failed to build the preview of $COMMIT_SHA. See the Vercel check."
    exit 1
  fi

  if [ "$SECONDS" -ge "$timeout_seconds" ]; then
    echo "::error::No preview of $COMMIT_SHA appeared within $timeout_seconds seconds."
    exit 1
  fi
  sleep "$interval_seconds"
done
