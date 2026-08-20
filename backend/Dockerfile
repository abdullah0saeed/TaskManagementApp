FROM node:20-alpine

# Set working directory
WORKDIR /usr/src/app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy application source code
COPY . .

# Build the TypeScript project
RUN npm run build

# Expose backend port
EXPOSE 5000

# Start server
CMD ["npm", "start"]
