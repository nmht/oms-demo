local jwt          = require "resty.jwt"
local cjson        = require "cjson"
local cache        = require "redis_cache"
local user_service = require "user_service"

local _M = {}
local JWT_SECRET = os.getenv("JWT_SECRET") or "jwt_secret"
local CACHE_TTL  = 300 -- 5 minutes

function _M.handle_auth_error(error_msg, status_code)
    ngx.log(ngx.ERR, "Authentication error: ", error_msg)
    status_code = status_code or 401
    ngx.status = status_code
    ngx.header.content_type = "application/json"
    ngx.say(cjson.encode({ error = "Authentication failed", message = error_msg, code = status_code, timestamp = ngx.time() }))
    ngx.exit(status_code)
end

function _M.get_user_context(user_id)
    local cache_key = "user_context:" .. user_id

    local context = cache.get(cache_key)
    if context then
        ngx.log(ngx.INFO, "Cache HIT key=", cache_key,
            " has_permissions=", tostring(context.permissions ~= nil),
            " has_store_ids=", tostring(context.store_ids ~= nil))
        return context
    end

    ngx.log(ngx.INFO, "Cache MISS key=", cache_key)
    local fresh_context, err = user_service.get_context(user_id)
    if not fresh_context then
        return nil, err
    end

    cache.set(cache_key, fresh_context, CACHE_TTL)
    return fresh_context
end

function _M.authenticate()
    local uri = ngx.var.uri
    local method = ngx.var.request_method

    -- Extract token from header
    local auth_header = ngx.var.http_authorization
    if not auth_header then
        _M.handle_auth_error("Missing Authorization header", 401)
        return
    end
    
    local token = auth_header:match("Bearer%s+(.+)")
    if not token then
        _M.handle_auth_error("Invalid Authorization header format", 401)
        return
    end

    -- Validate JWT
    local jwt_obj = jwt:verify(JWT_SECRET, token)
    if not jwt_obj or not jwt_obj.valid then
        _M.handle_auth_error((jwt_obj and jwt_obj.reason) or "Token validation failed", 401)
        return
    end
    
    local payload = jwt_obj.payload

    -- Resolve user ID and fetch user context
    local user_id = payload.id or payload.sub

    local user_context, ctx_err = _M.get_user_context(user_id)
    if not user_context then
        ngx.log(ngx.ERR, "Failed to fetch user context for ", user_id, ": ", ctx_err or "unknown error")
        _M.handle_auth_error("Failed to fetch user context", 500)
        return
    end

    -- All requests passing this point are authenticated
    -- Propagate validated identity to upstream services via headers
    ngx.req.set_header("X-Authenticated", "true")
    ngx.req.set_header("X-Auth-Source", "api-gateway")
    
    if user_id then
        ngx.req.set_header("X-User-ID", user_id)
    end

    if user_context.permissions then
        local permissions_encoded = type(user_context.permissions) == "table" and
            cjson.encode(user_context.permissions) or user_context.permissions
        ngx.req.set_header("X-User-Permissions", permissions_encoded)
        ngx.log(ngx.DEBUG, "[AUTH] X-User-Permissions sent: ", permissions_encoded)
    end

    if user_context.store_ids then
        local store_ids_encoded = type(user_context.store_ids) == "table" and
            cjson.encode(user_context.store_ids) or user_context.store_ids
        ngx.req.set_header("X-User-Store-Ids", store_ids_encoded)
        ngx.log(ngx.DEBUG, "[AUTH] X-User-Store-Ids sent: ", store_ids_encoded)
    end

    -- Clear the original authorization header — never forward the raw JWT to backends
    ngx.req.clear_header("Authorization")

    ngx.log(ngx.INFO, string.format("[AUTH] Authenticated - User: %s, URI: %s %s", user_id, method, uri))
end

return _M
