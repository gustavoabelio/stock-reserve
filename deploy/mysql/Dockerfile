FROM mysql:8.4

COPY src/main/resources/db/schema.sql /docker-entrypoint-initdb.d/01-schema.sql
COPY docker/02-permissoes.sh /docker-entrypoint-initdb.d/02-permissoes.sh

CMD ["mysqld", "--performance-schema=OFF", "--innodb-buffer-pool-size=64M", "--innodb-redo-log-capacity=32M", "--max-connections=20", "--skip-log-bin"]
