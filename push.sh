#!/bin/bash
# Push Raumschach changes to GitHub
# Usage: ./push.sh   or   ./push.sh "Your commit message"

cd "$(dirname "$0")"

git add -A
msg="${1:-Update Raumschach}"

if [ -z "$(git status --porcelain)" ]; then
  echo "Nothing to commit."
  exit 0
fi

git commit -m "$msg"
git push

echo "Done."
