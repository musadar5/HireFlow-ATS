# Use official Node.js LTS alpine image for security and small footprint
FROM node:20-alpine

# Set directory for all operations
WORKDIR /usr/src/app

# Set environment to production to ensure optimized builds and error handling
ENV NODE_ENV=production

# Copy package files first to leverage Docker layer caching
# Assuming build context is the project root
COPY backend/package*.json ./

# Install only production dependencies
# 'npm ci' is faster and more reliable than 'npm install' for CI/CD/Prod
RUN npm ci --only=production && npm cache clean --force

# Copy the rest of the backend application code
COPY backend/ .

# Change ownership to non-root 'node' user defined in the alpine image
# This is a critical security best practice
RUN chown -R node:node /usr/src/app

# Switch to non-root user
USER node

# Expose the port the app runs on
EXPOSE 5000

# Start the application
CMD ["node", "server.js"]
