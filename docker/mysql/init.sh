#!/bin/bash
# Runs once, when the database volume is empty. The MariaDB image has already created
# MARIADB_DATABASE, and MARIADB_USER with access to it.
set -euo pipefail

export MYSQL_PWD="${MARIADB_ROOT_PASSWORD}"

# The image creates the database with the server's default collation. Tables added by
# later migrations would inherit it and differ from the imported ones.
mariadb -uroot -e "ALTER DATABASE \`${MARIADB_DATABASE}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"

echo "Importing TFVM database dump (this can take a few minutes)..."

# The Adminer export has its own CREATE DATABASE, which fails because the database exists.
# A mariadb-dump export has none. Both work here.
sed '1,50s/^CREATE DATABASE `/CREATE DATABASE IF NOT EXISTS `/' /docker-imports/dbexport.sql \
  | mariadb -uroot --binary-mode "${MARIADB_DATABASE}"

tables=$(mariadb -uroot -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '${MARIADB_DATABASE}'")
if [ "${tables}" -eq 0 ]; then
  echo "No tables in ${MARIADB_DATABASE} after the import. Does the dump use another database name?" >&2
  exit 1
fi

echo "Database import complete (${tables} tables)."
