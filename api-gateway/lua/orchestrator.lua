local reqargs = require "resty.reqargs"
local http = require "resty.http"
local cjson = require "cjson"

local _M = {}

function _M.handle_file_upload()
    local content_type = ngx.req.get_headers()["Content-Type"]
    if not content_type or not string.find(content_type, "multipart/form-data") then
        return -- Not a file upload, do nothing
    end

    -- For multipart requests, read the body and parse arguments
    ngx.req.read_body()
    local get, post, files = reqargs()

    if not files then
        -- This is a multipart request but contains no files.
        -- We'll convert the POST data to JSON and forward it.
        local new_body = cjson.encode(post)
        ngx.req.set_body_data(new_body)
        ngx.req.set_header("Content-Type", "application/json")
        ngx.req.set_header("Content-Length", #new_body)
        return
    end

    -- Find the first file to upload. This script assumes only one file.
    local file_to_upload
    for field, file in pairs(files) do
        file_to_upload = file
        break
    end

    if file_to_upload then
        -- 1. Send file to service-media
        local httpc = http.new()
        local res, err = httpc:request_uri(ngx.var.service_media_upstream, {
            method = "POST",
            body = file_to_upload.content,
            headers = {
                ["Content-Type"] = file_to_upload.mime,
                ["Content-Disposition"] = 'attachment; filename="' .. file_to_upload.name .. '"'
            }
        })

        if not res or res.status >= 400 then
            ngx.log(ngx.ERR, "failed to upload file to service-media: ", err or res.body)
            return ngx.exit(503)
        end

        -- 2. Add the returned URL to the POST data
        local media_response = cjson.decode(res.body)
        post.avatar = media_response.url -- The key is 'avatar'
    end

    -- 3. Forward the combined data as JSON to the downstream service
    local new_body = cjson.encode(post)
    ngx.req.set_body_data(new_body)

    ngx.req.set_header("Content-Type", "application/json")
    ngx.req.set_header("Content-Length", #new_body)
end

return _M

