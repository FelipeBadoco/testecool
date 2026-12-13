FROM node:20-alpine

WORKDIR /app

ARG APP_VERSION=dev
ARG GIT_SHA=local
ARG BUILD_DATE=unknown

ENV PORT=3000 \
    APP_VERSION=${APP_VERSION} \
    GIT_SHA=${GIT_SHA} \
    BUILD_DATE=${BUILD_DATE}

COPY server.js ./

EXPOSE 3000

CMD ["node", "server.js"]
