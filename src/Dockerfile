# FROM node:22

# WORKDIR /app

# COPY package*.json ./

# RUN npm install 

# COPY . . 

# ENV PORT=3000

# EXPOSE 3000

# CMD ["npm", "start"]


# Build stage
FROM node:18 AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Serve stage
FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]