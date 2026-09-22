#!/bin/bash
set -euo pipefail

echo "Importing TFVM database dump (this can take a few minutes)..."

mariadb -uroot -p"${MARIADB_ROOT_PASSWORD}" --binary-mode < /docker-imports/dbexport.sql

mariadb -uroot -p"${MARIADB_ROOT_PASSWORD}" --binary-mode <<SQL
CREATE USER IF NOT EXISTS 'tfvm'@'%' IDENTIFIED BY 'tfvm';
GRANT ALL PRIVILEGES ON \`tfvm-dev_nhworld_net\`.* TO 'tfvm'@'%';
FLUSH PRIVILEGES;
SQL

echo "Database import complete."
