#!/bin/bash
# Saves your Mistral API key in the .env file at the root of the project.
set -euo pipefail
cd "$(dirname "$0")/.."

# Stop if Git could commit the file that holds the key.
if ! git check-ignore -q .env; then
  echo "Add .env to .gitignore first, so the key is never committed."
  exit 1
fi

# -s hides the key while you paste it.
read -r -s -p "Paste your Mistral API key, then press Enter: " key
echo
if [[ ! "$key" =~ ^[A-Za-z0-9_-]+$ ]]; then
  echo "That doesn't look like a key. Nothing was saved."
  exit 1
fi

# Keep the other lines of .env and replace only the key.
umask 077
touch .env
others=$(grep -v '^MISTRAL_API_KEY=' .env || true)
printf '%s\n' ${others:+"$others"} "MISTRAL_API_KEY=$key" > .env
chmod 600 .env
echo "Saved in .env."
