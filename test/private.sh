#!/bin/sh
# Looks for private data before it gets public: e-mail addresses, addresses in the home network, coordinates.
# Your own words, such as the name of your town, go one per line into the file .git/private-words. That file is never published.
# Usage: sh test/private.sh                    all files
#        sh test/private.sh <commit range>     what these commits add, with their messages and authors
# test/pre-push uses it to stop such a push. Pictures cannot be searched.
cd "$(git rev-parse --show-toplevel)" || exit 1
general='[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}|(192\.168|10\.[0-9]{1,3}|172\.(1[6-9]|2[0-9]|3[01]))\.[0-9]{1,3}\.[0-9]{1,3}|(latitude|longitude)["'"'"': =]+-?[0-9]+\.[0-9]+'
words=$(git rev-parse --git-path private-words)
if [ $# -gt 0 ]; then
  text=$(git log -p --no-color --format='commit %h%n%an <%ae>%n%cn <%ce>%n%B' "$@" | grep -v '^-') || exit 1
else
  text=$(git grep -nI --untracked '' -- . ':!test/private.sh')
fi
[ -n "$text" ] || exit 0
found=$(
  printf '%s\n' "$text" | sed -E 's/[A-Za-z0-9._+-]*@users\.noreply\.github\.com//g; s/noreply@(anthropic|github)\.com//g' | grep -iE "$general"
  if [ -s "$words" ]; then sed 's/\r$//; /^[[:space:]]*$/d' "$words" > "$words.tmp"; printf '%s\n' "$text" | grep -iF -f "$words.tmp"; rm -f "$words.tmp"; fi
)
[ -z "$found" ] && { echo "No private data found"; exit 0; }
printf '%s\n' "$found" | cut -c1-200 | head -20
echo "PRIVATE DATA FOUND"
exit 1
