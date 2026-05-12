FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma

RUN npm install

COPY . .

ENV DATABASE_URL="postgresql://mango:mango@postgres:5432/mango"

RUN npx prisma generate

EXPOSE 9000

CMD ["sh", "-c", "npx prisma migrate deploy && npx tsx server.ts"]