# Stage 1: Build stage
FROM openresty/openresty:alpine-fat AS builder

RUN apk add --no-cache curl ca-certificates luarocks

# Install Lua modules
RUN luarocks install lua-resty-openssl && \
    luarocks install lua-resty-jwt && \
    luarocks install lua-resty-http && \
    luarocks install lua-resty-reqargs

# Stage 2: Runtime stage
FROM openresty/openresty:alpine

# Copy only the installed Lua libraries from the builder
COPY --from=builder /usr/local/openresty/luajit/share/lua/5.1/ /usr/local/openresty/luajit/share/lua/5.1/
COPY --from=builder /usr/local/openresty/luajit/lib/lua/5.1/ /usr/local/openresty/luajit/lib/lua/5.1/

# Install only the runtime dependencies (curl for healthcheck)
RUN apk add --no-cache curl

# Copy nginx configuration and Lua scripts
COPY nginx.conf /etc/nginx/nginx.conf
COPY lua/ /etc/nginx/lua/
COPY locations/ /etc/nginx/locations/

# Create log directory and set permissions
RUN mkdir -p /var/log/nginx && \
    chmod -R 755 /etc/nginx/lua/

# Expose port
EXPOSE 8080

# Health check to ensure the gateway is running
HEALTHCHECK --interval=300s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8080/health || exit 1

# Start NGINX in the foreground
CMD ["/usr/local/openresty/bin/openresty", "-c", "/etc/nginx/nginx.conf", "-g", "daemon off;"]