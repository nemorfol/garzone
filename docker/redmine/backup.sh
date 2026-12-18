#!/bin/bash
# Backup del Redmine locale: dump del database + archivio degli allegati in privato/backup/ (fuori dal repo).
# Uso: bash docker/redmine/backup.sh
set -eu
cd "$(dirname "$0")"
DEST="../../privato/backup"
mkdir -p "$DEST"
TS=$(date +%Y%m%d-%H%M)
docker compose exec -T db pg_dump -U redmine -d redmine --clean --if-exists | gzip > "$DEST/redmine-db-$TS.sql.gz"
docker compose exec -T redmine tar -C /usr/src/redmine -czf - files > "$DEST/redmine-files-$TS.tar.gz"
ls -lh "$DEST"/redmine-*-"$TS".*
