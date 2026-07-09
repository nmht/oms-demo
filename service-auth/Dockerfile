# Stage 1: Builder - Installs all dependencies and copies source code
FROM node:20 as builder

WORKDIR /app

# Copy package files and install all dependencies
COPY package*.json ./
RUN npm install

# Copy the rest of the application source code
COPY . .

# Stage 2: Production - Creates the final, lean image
FROM node:20-alpine

WORKDIR /app

# Create a non-root user and group for better security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
# Copy only the necessary production artifacts from the builder stage
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/src ./src

# Set ownership of the application files to the non-root user
RUN chown -R appuser:appgroup /app

# Switch to the non-root user
USER appuser

# Expose the application port
EXPOSE 3020

# Health check to ensure the service is running
HEALTHCHECK --interval=300s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3020/auth/verify', (res) => { process.exit(res.statusCode === 401 ? 0 : 1) })"

# The command to start the application
CMD ["npm", "start"]
