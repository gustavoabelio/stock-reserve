#!/bin/bash
# A imagem oficial já criou o usuário. A API só precisa de DML no próprio banco.
# Nomes restritos a identificadores simples; senhas não entram no SQL nem nos argumentos.
[[ "$MYSQL_DATABASE" =~ ^[a-zA-Z0-9_]+$ && "$MYSQL_USER" =~ ^[a-zA-Z0-9_]+$ ]] || exit 1
database_grant="${MYSQL_DATABASE//_/\\_}"
MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot <<SQL
REVOKE ALL PRIVILEGES, GRANT OPTION FROM '$MYSQL_USER'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON \`$database_grant\`.* TO '$MYSQL_USER'@'%';
SQL
