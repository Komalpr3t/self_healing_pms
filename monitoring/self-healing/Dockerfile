FROM node:20-alpine

WORKDIR /app

COPY package.json ./
COPY controller.js server.js ./

EXPOSE 5000

CMD ["node", "server.js"]
