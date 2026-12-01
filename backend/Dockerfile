FROM node:22-bookworm-slim AS ui
WORKDIR /src
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM php:8.3-cli-bookworm
RUN apt-get update \
    && apt-get install -y --no-install-recommends libsqlite3-dev \
    && docker-php-ext-install pdo_sqlite \
    && apt-get purge -y --auto-remove libsqlite3-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /var/www/html
COPY backend /var/www/html/backend
COPY routes /var/www/html/routes
COPY media /var/www/html/media
COPY --from=ui /src/dist /tmp/dist
RUN cp /tmp/dist/index.html /var/www/html/backend/public/index.html \
    && mkdir -p /var/www/html/backend/public/assets \
    && cp -a /tmp/dist/assets/. /var/www/html/backend/public/assets/ \
    && if [ -f /tmp/dist/favicon.svg ]; then cp /tmp/dist/favicon.svg /var/www/html/backend/public/favicon.svg; fi \
    && rm -rf /tmp/dist \
    && mkdir -p /var/www/data /var/www/storage/screenshots \
    && printf 'upload_max_filesize=8M\npost_max_size=12M\n' > /usr/local/etc/php/conf.d/uploads.ini

EXPOSE 8080
CMD ["php", "-S", "0.0.0.0:8080", "-t", "/var/www/html/backend/public", "/var/www/html/backend/public/index.php"]
