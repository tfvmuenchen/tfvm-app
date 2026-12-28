#!/usr/bin/env bash
# Adds everything Git does not track to cms/ from the administrator's archive: October
# core, vendor, third-party plugins, media and uploads.
#
# Usage: scripts/provision-cms.sh path/to/tfvm-dev.zip
#
# Files that already exist are never overwritten, so tracked files win over the archive
# and running it again is safe. The archive's .env and auth.json are not extracted.
set -euo pipefail

archive_sha256=1b4f69d335512c74e6800b6ac901f7a6f37ce77c89eb831d2e798e2ec19f22d1
prefix=data/docker/persistent/nhsites-ext-prod/tfvm-dev.nhworld.net/html

fail() {
  echo "Error: $*" >&2
  exit 1
}

[ $# -eq 1 ] || fail "usage: scripts/provision-cms.sh path/to/tfvm-dev.zip"
[ -f "$1" ] || fail "archive not found: $1"
archive=$(realpath "$1")
cd "$(dirname "$0")/.."

for tool in unzip rsync sha256sum; do
  command -v "$tool" > /dev/null || fail "$tool is not installed"
done
[ -f docker/mysql/dumps/dbexport.sql ] \
  || fail "docker/mysql/dumps/dbexport.sql is missing. Place the database dump there first (see README.md)."

echo "Checking the archive..."
[ "$(sha256sum < "$archive" | cut -d' ' -f1)" = "$archive_sha256" ] \
  || fail "unexpected checksum. This is not the tfvm-dev.zip the project was tested with."

staging=$(mktemp -d)
trap 'rm -rf "$staging"' EXIT

echo "Extracting..."
unzip -q "$archive" "$prefix/*" -d "$staging" -x \
  "$prefix/.env" "$prefix/auth.json" "$prefix/themes/*" \
  "$prefix/storage/cms/*" "$prefix/storage/framework/*" "$prefix/storage/logs/*" \
  "$prefix/storage/storage/*" "$prefix/storage/temp/*"
source_dir="$staging/$prefix"

# The archive's files are 0640. Apache runs as another user (www-data): it has to read
# the code and write to storage/ and bootstrap/cache/.
chmod -R u=rwX,go=rX "$source_dir"
chmod -R a+rwX "$source_dir/storage"

echo "Copying into cms/..."
umask 000
rsync -rl --ignore-existing "$source_dir/" cms/
mkdir -p cms/bootstrap/cache cms/storage/logs cms/storage/temp/public \
  cms/storage/cms/{cache,combiner,twig} cms/storage/framework/{cache,sessions,views}
umask 022

if [ ! -f docker/php/local.env ]; then
  key="base64:$(head -c 32 /dev/urandom | base64)"
  (umask 077 && sed "s|^APP_KEY=.*|APP_KEY=$key|" docker/php/local.env.example > docker/php/local.env)
  chmod 644 docker/php/local.env
  echo "Created docker/php/local.env with a new APP_KEY."
fi

echo "Done. Next: docker compose up (see README.md)."
