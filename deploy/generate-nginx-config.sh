#!/bin/bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
output=deploy/nginx.production.conf
temporary_config=$(mktemp "$output.XXXXXXXX")
trap 'rm -f -- "$temporary_config"' EXIT
trap 'exit 1' HUP INT TERM

{
  cat deploy/nginx.real-ip.conf
  printf '\n'
  cat frontend/nginx.conf
} > "$temporary_config"
chmod 0644 "$temporary_config"
mv -T -- "$temporary_config" "$output"
