local httpc = require "resty.http"
local cjson = require "cjson"

local _M = {}

local USER_SYSTEM_URL = "http://service-system:3030"

function _M.get_context(user_id)
    ngx.log(ngx.INFO, "Fetching context for user: ", user_id)
    local http_client = httpc.new()
    local context = {}

    -- Define headers for internal service calls, passing the user's ID
    local headers = { ["X-User-ID"] = user_id }

    -- 1. Fetch permissions
    local perm_res, perm_err = http_client:request_uri(USER_SYSTEM_URL .. "/rbac/me/permissions", {
        method = "GET",
        headers = headers
    })

    if perm_res and perm_res.status == 200 then
        context.permissions = cjson.decode(perm_res.body).result
        ngx.log(ngx.DEBUG, "[USER_SERVICE] Raw permissions result: ", cjson.encode(context.permissions))
    else
        ngx.log(ngx.ERR, "Failed to fetch permissions for user ", user_id, ": ", perm_res and perm_res.body or perm_err)
        return nil, "Failed to fetch permissions"
    end

    -- 2. Fetch store IDs
    local store_res, store_err = http_client:request_uri(USER_SYSTEM_URL .. "/users/me/assigned-stores", {
        method = "GET",
        headers = headers
    })

    if store_res and store_res.status == 200 then
        context.store_ids = cjson.decode(store_res.body).result
        ngx.log(ngx.DEBUG, "[USER_SERVICE] Raw store_ids result: ", cjson.encode(context.store_ids))
    else
        ngx.log(ngx.ERR, "Failed to fetch store IDs for user ", user_id, ": ", store_res and store_res.body or store_err)
        return nil, "Failed to fetch store IDs"
    end

    -- Log the fetched context
    ngx.log(ngx.INFO, "Successfully fetched context for user: ", user_id)
    return context, nil
end

return _M
