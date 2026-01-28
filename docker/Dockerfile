FROM nginx

ENV NGINX_SERVER_NAME _
ENV NGINX_CLIENT_MAX_BODY_SIZE 1024m
# A supprimer quand traefik sera en place
ENV LRM_FACTORY_APP_HOSTNAME lrm-factory-application
ENV LRM_FACTORY_APP_PORT 8080

COPY ./docker/robots.txt /usr/share/nginx/html
COPY ./docker/default.conf.template /etc/nginx/templates/
ADD ./dist/lrm-factory-gui.tgz /usr/share/nginx/html
