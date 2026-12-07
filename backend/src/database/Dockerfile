FROM postgres:17-alpine

COPY init/00-create-app-role.sh /docker-entrypoint-initdb.d/00-create-app-role.sh
RUN chmod 755 /docker-entrypoint-initdb.d/00-create-app-role.sh
