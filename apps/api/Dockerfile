FROM node:22-alpine
WORKDIR /app
RUN mkdir -p /app/storage
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 4000
CMD ["npm", "run", "start:prod"]
