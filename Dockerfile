# built once on the machine's own platform: the result is plain JavaScript and runs on any
FROM --platform=$BUILDPLATFORM node:24-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 DOCKER_BUILD=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# sharp resizes images, which Storebeat doesn't do, and it is the only platform-specific part
RUN npm run build && rm -rf .next/standalone/node_modules/sharp .next/standalone/node_modules/@img

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=4300 HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/lib ./lib
COPY LICENSE ./
VOLUME /app/data
EXPOSE 4300
CMD ["node", "server.js"]
