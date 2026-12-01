#!/usr/bin/env bash
set -euo pipefail
umask 022

app_root="$1"
release_id="$2"
site_url="$3"
release="$app_root/releases/$release_id"
current="$app_root/current"
next="$app_root/.next-$release_id"
served_index="$(mktemp "$app_root/.served-index.XXXXXX")"

previous=""
if [[ -L "$current" ]]; then
  previous="$(readlink "$current")"
fi

switched=false
release_is_healthy=false
finish() {
  rm -f -- "$next" "$served_index"
  if [[ "$switched" == true && "$release_is_healthy" == false ]]; then
    if [[ -n "$previous" ]]; then
      ln -s "$previous" "$next"
      mv -Tf -- "$next" "$current"
    else
      rm -f -- "$current"
    fi
  fi
}
trap finish EXIT

test -s "$release/index.html"
test -s "$release/styles.css"
test -s "$release/packing.js"

ln -s "$release" "$next"
mv -Tf -- "$next" "$current"
switched=true

curl --fail --silent --show-error --retry 2 --max-time 15 \
  "$site_url/" -o "$served_index"
if ! cmp --silent "$release/index.html" "$served_index"; then
  echo "HTTPS served a different index.html for $release_id" >&2
  exit 1
fi
release_is_healthy=true

# Preserve the active and previous builds for rollback.
for old_release in "$app_root"/releases/*; do
  if [[ -d "$old_release" && "$old_release" != "$release" && "$old_release" != "$previous" ]]; then
    rm -rf -- "$old_release"
  fi
done
