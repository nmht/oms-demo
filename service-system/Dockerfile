# Stage 1: Builder - Installs dependencies and builds the application
FROM node:20 as builder

WORKDIR /app

# Copy package files and install all dependencies
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Copy the rest of the source code and build the application
COPY . .
RUN npm run build

# Stage 2: Production - Creates the final, lean image
FROM node:20-alpine

WORKDIR /app

# Create a non-root user and group for better security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy only the necessary production artifacts from the builder stage
COPY --from=builder /app/package*.json ./
# In a production build, we only need production dependencies. This command will prune devDependencies.
RUN npm install --omit=dev --legacy-peer-deps
COPY --from=builder /app/dist ./dist

# Set ownership of the application files to the non-root user
RUN chown -R appuser:appgroup /app

# Switch to the non-root user
USER appuser

# Expose the application port
EXPOSE 3030

# Health check to ensure the service is running
# HEALTHCHECK --interval=300s --timeout=3s --start-period=5s --retries=3 \
#   CMD node -e "require('http').get('http://localhost:3030/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) }).on('error', () => process.exit(1))"

# The command to start the production-ready application
CMD ["npm", "run", "start:prod"]
