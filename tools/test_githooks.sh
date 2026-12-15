#!/usr/bin/env bash
# Tests .githooks/ against a throwaway repository and remote. Runs on the host, without Docker;
# `./run check` calls it.
set -euo pipefail

cd "$(dirname "$0")/.."
hooks="$PWD/.githooks"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

# Nothing from the person's own git setup (signing, templates, hooks) takes part.
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
export GIT_AUTHOR_NAME=test GIT_AUTHOR_EMAIL=test@example.invalid
export GIT_COMMITTER_NAME=test GIT_COMMITTER_EMAIL=test@example.invalid

count=0
failed=0

# expect <ok | text the rejection must contain> <description> <command...>
expect() {
  local want="$1" what="$2" output status=0
  shift 2
  output="$("$@" 2>&1)" || status=$?
  count=$((count + 1))
  if [[ "$want" == ok ]]; then
    ((status == 0)) && return
  else
    ((status != 0)) && [[ "$output" == *"$want"* ]] && return
  fi
  echo "FAIL  githooks: $what (exit $status)"
  echo "$output"
  failed=1
}

# Stages one file, tries to commit it and leaves the index as it was if the commit is rejected.
commit_file() {
  local status=0
  mkdir -p "$(dirname "$1")"
  echo "$RANDOM" >"$1"
  git add -f -- "$1"
  git commit -qm "${2:-Añade un fichero}" || status=$?
  if ((status)); then
    git rm -qf --cached -- "$1"
    rm -f -- "$1"
  fi
  return "$status"
}

git init -q --bare "$tmp/remote.git"
git init -q -b develop "$tmp/repo"
cd "$tmp/repo"
git remote add origin "$tmp/remote.git"
# Stands in for the documentation check: it fails while docs-broken exists.
mkdir tools
printf '#!/bin/sh\n[ ! -e docs-broken ]\n' >tools/check_agents_md.sh
chmod +x tools/check_agents_md.sh
git add .
git commit -qm "Inicial"
git branch main
git push -q origin develop main
git config core.hooksPath "$hooks"

expect "commit en 'develop'" "commit on develop" commit_file a.txt
git switch -q main
expect "commit en 'main'" "commit on main" commit_file a.txt

git switch -q -c feat/one
expect ok "commit on a branch" commit_file a.txt
expect "puede llevar secretos" "settings.env" commit_file settings.env
expect "puede llevar secretos" ".env.local in a folder" commit_file "a folder/.env.local"
expect ok ".env.example" commit_file .env.example
expect "taparía" "nested CLAUDE.md" commit_file src/CLAUDE.md
expect "código generado" "generated client" commit_file src/shared/api/generated/client.ts
expect "prefijo de tipo" "typed title" commit_file b.txt "feat(clips): filtro"
expect ok "title with a colon" commit_file b.txt "Corrige el pie: faltaba el enlace"

expect ok "push of a new branch" git push -q origin feat/one
expect "directo a 'develop'" "push to develop" git push origin HEAD:develop
expect "directo a 'main'" "deleting main" git push origin :main

touch docs-broken
commit_file c.txt
expect "documentación" "push with broken docs" git push origin feat/one
rm docs-broken
expect ok "push that moves the branch forward" git push -q origin feat/one

git reset -q --hard HEAD~1
commit_file d.txt
expect "perdería commits" "push --force" git push --force origin feat/one
expect "perdería commits" "push with +ref" git push origin +feat/one
expect ok "deleting a remote branch" git push -q origin :feat/one

git switch -q develop
expect "commit en 'develop'" "merge commit on develop" git merge --no-ff -m "Mergea" feat/one

if ((failed)); then
  echo "test_githooks: FAILED"
  exit 1
fi
echo "ok    githooks: $count cases"
