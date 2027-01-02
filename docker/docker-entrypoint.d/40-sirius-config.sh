#!/bin/sh
# Writes the runtime configuration the SPA loads from /config.js, from this container's
# environment, so one image serves any instance. Run by the nginx image's entrypoint.
set -eu

# Prints its argument as the inside of a JSON string: control characters dropped, backslash and
# double quote escaped, and "<" encoded so a value can never close a script tag.
json_escape() {
    printf '%s' "$1" \
        | tr -d '\000-\037' \
        | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' -e 's/</\\u003c/g'
}

target_dir=/tmp/sirius
mkdir -p "$target_dir"

cat > "$target_dir/config.js" <<EOF
window.__SIRIUS_CONFIG__ = {
  "apiBaseUrl": "$(json_escape "${SIRIUS_API_BASE_URL:-/api}")",
  "instanceName": "$(json_escape "${SIRIUS_INSTANCE_NAME:-Cliponomicon}")",
  "accentColor": "$(json_escape "${SIRIUS_ACCENT_COLOR:-#8b5cf6}")"
};
EOF

echo "40-sirius-config.sh: wrote $target_dir/config.js"
