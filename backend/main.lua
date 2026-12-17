local logger     = require("logger")
local millennium = require("millennium")

-- define the RPC functions
require("rpc_functions")

local function on_load()
    logger:info("Loaded with Millennium version " .. millennium.version())
    millennium.ready()
end

-- Called when your plugin is unloaded. This happens when the plugin is disabled or Steam is shutting down.
-- NOTE: If Steam crashes or is force closed by task manager, this function may not be called -- so don't rely on it for critical cleanup.
local function on_unload()
    logger:info("Plugin unloaded")
end

-- Called when the Steam UI has fully loaded.
local function on_frontend_loaded()
    logger:info("Frontend load notification received!")
    -- once the frontend is loaded, we can make calls with it.
end

-- IMPORTANT: Millennium only applies `transforms` *inside the region matched by `find`*,
-- and reports the patch as "matched" even when a transform changes nothing. So
-- `find` must cover everything `match` needs; we use the same pattern for both.
--
-- Captures: \1 prefix, \2 appid, \3 overlayPinned, \4 jsx runtime, \5 call body.
local ACHIEVEMENTS_VIEW =
[=[(\{appid:([\w$]+),[^{}]*?overlayPinned:([\w$]+)=[^,{}]+[,}].*?)\(0,([\w$]+)\.jsxs\)\(([\w$.]+,\{direction:.column.,[^\[\]]*?children:\[\(0,[\w$]+\.jsx\)\([^\[\]]*?setTypeFilter:[^\[\]]*?compareTo:[\w$]+\}\)\]\}\))]=]

local function get_patches()
    return {
        {
            file = [=[(?:sp|chunk~[0-9a-f]+)\.js]=],
            find = ACHIEVEMENTS_VIEW,
            transforms = {
                {
                    match = ACHIEVEMENTS_VIEW,
                    replace =
                    [[\1(0,\4.jsx)(#{{self}}?.UASAchievementView?.Tabs||(p=>p.children),{appid:\2,overlayPinned:\3,children:(0,\4.jsxs)(\5})]],
                }
            }
        }
    }
end

return {
    on_frontend_loaded = on_frontend_loaded,
    on_load = on_load,
    on_unload = on_unload,
    patches = get_patches()
}
