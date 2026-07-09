local redis = require "resty.redis"
local cjson = require "cjson"

local _M = {}

local REDIS_HOST    = "redis"
local REDIS_PORT    = 6379
local REDIS_TIMEOUT = 1000   -- ms
local KEEPALIVE_MS  = 10000
local KEEPALIVE_SZ  = 100

-- Open a pooled Redis connection.
-- Returns (conn) on success, (nil, err) on failure.
local function connect()
    local conn, err = redis:new()
    if not conn then
        return nil, "Failed to create redis instance: " .. (err or "unknown")
    end

    conn:set_timeout(REDIS_TIMEOUT)

    local ok, err = conn:connect(REDIS_HOST, REDIS_PORT)
    if not ok then
        return nil, "Failed to connect to redis: " .. (err or "unknown")
    end

    return conn
end

-- Return the connection to the pool.
local function release(conn)
    conn:set_keepalive(KEEPALIVE_MS, KEEPALIVE_SZ)
end

-- Get a JSON-decoded value from cache.
-- Returns (value_table) on hit, (nil) on miss/error.
function _M.get(key)
    local conn, err = connect()
    if not conn then
        ngx.log(ngx.ERR, err)
        return nil
    end

    local raw, get_err = conn:get(key)
    release(conn)

    if get_err then
        ngx.log(ngx.ERR, "Redis GET error for key=", key, ": ", get_err)
        return nil
    end

    if raw == ngx.null or raw == nil then
        return nil
    end

    return cjson.decode(raw)
end

-- Store a JSON-encoded value in cache with a TTL (seconds).
function _M.set(key, value, ttl)
    local conn, err = connect()
    if not conn then
        ngx.log(ngx.ERR, err)
        return
    end

    local ok, set_err = conn:setex(key, ttl, cjson.encode(value))
    release(conn)

    if not ok then
        ngx.log(ngx.ERR, "Redis SETEX error for key=", key, ": ", set_err)
    end
end

return _M
