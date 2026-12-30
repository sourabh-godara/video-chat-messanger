#!/bin/bash
# Creates multiple Postgres databases in one container
set -e

create_db() {
    local db=$1
    echo "Creating database '$db'"
    psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" <<-EOSQL
        CREATE DATABASE $db;
        GRANT ALL PRIVILEGES ON DATABASE $db TO $POSTGRES_USER;
EOSQL
}

# Parse comma-separated POSTGRES_MULTIPLE_DATABASES env var
IFS=',' read -ra DATABASES <<< "$POSTGRES_MULTIPLE_DATABASES"
for db in "${DATABASES[@]}"; do
    create_db "$db"
done