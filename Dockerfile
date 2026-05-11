FROM postgres:15-bookworm

RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    curl \
    ca-certificates \
    gnupg \
    && mkdir -p /etc/apt/keyrings \
    && curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key | gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg \
    && echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_20.x nodistro main" > /etc/apt/sources.list.d/nodesource.list \
    && apt-get update \
    && apt-get install -y nodejs \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build

RUN git init \
    && git config user.email "docker@example.com" \
    && git config user.name "Docker Builder" \
    && git add . \
    && git commit -m "Initial project state"

ENV POSTGRES_USER=postgres
ENV POSTGRES_PASSWORD=postgres
ENV POSTGRES_DB=return_management
ENV DB_HOST=127.0.0.1
ENV DB_PORT=5432
ENV DB_USERNAME=postgres
ENV DB_PASSWORD=postgres
ENV DB_DATABASE=return_management
ENV JWT_SECRET=return-management-secret-key-2024
ENV JWT_EXPIRES_IN=24h
ENV NODE_ENV=production

COPY docker-start.sh /docker-start.sh
RUN chmod +x /docker-start.sh

EXPOSE 3000

ENTRYPOINT []
CMD ["/docker-start.sh"]
