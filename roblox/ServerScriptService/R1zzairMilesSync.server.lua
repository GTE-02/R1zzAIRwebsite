--[[
    R1zz Air Linked Miles Sync (Website <-> Roblox Game)
    Place in: ServerScriptService/R1zzairMilesSync

    Creates `leaderstats.R1zzMiles` on player join synced from Supabase,
    and exposes a BindableFunction `_G.AwardR1zzMiles(player, delta, reason)`
    for your flight completion / cabin crew scripts!
]]

local HttpService = game:GetService("HttpService")
local Players = game:GetService("Players")

local API_BASE_URL = "https://your-r1zzair-website.vercel.app"
local ROBLOX_API_SECRET = "change-me-to-a-strong-random-secret"

local function syncPlayerMiles(player: Player)
	local leaderstats = player:FindFirstChild("leaderstats")
	if not leaderstats then
		leaderstats = Instance.new("Folder")
		leaderstats.Name = "leaderstats"
		leaderstats.Parent = player
	end

	local milesValue = leaderstats:FindFirstChild("R1zzMiles")
	if not milesValue then
		milesValue = Instance.new("IntValue")
		milesValue.Name = "R1zzMiles"
		milesValue.Value = 0
		milesValue.Parent = leaderstats
	end

	local ok, response = pcall(function()
		return HttpService:RequestAsync({
			Url = string.format(
				"%s/api/roblox/miles?robloxUserId=%d&username=%s",
				API_BASE_URL,
				player.UserId,
				HttpService:UrlEncode(player.Name)
			),
			Method = "GET",
			Headers = {
				["x-api-key"] = ROBLOX_API_SECRET,
			},
		})
	end)

	if ok and response and response.Success then
		local decodedOk, data = pcall(function()
			return HttpService:JSONDecode(response.Body)
		end)
		if decodedOk and type(data) == "table" and data.ok then
			milesValue.Value = tonumber(data.balance) or 0
			player:SetAttribute("R1zzTier", tostring(data.tier or "Silver"))
		end
	end
end

-- Call this from any Server Script when a flight lands!
-- Example: _G.AwardR1zzMiles(player, 250, "Completed Flight RZ101")
_G.AwardR1zzMiles = function(player: Player, delta: number, reason: string?): boolean
	local ok, response = pcall(function()
		return HttpService:RequestAsync({
			Url = API_BASE_URL .. "/api/roblox/miles",
			Method = "POST",
			Headers = {
				["Content-Type"] = "application/json",
				["x-api-key"] = ROBLOX_API_SECRET,
			},
			Body = HttpService:JSONEncode({
				robloxUserId = player.UserId,
				username = player.Name,
				delta = delta,
				reason = reason or "In-Game Flight Completed",
			}),
		})
	end)

	if ok and response and response.Success then
		local decodedOk, data = pcall(function()
			return HttpService:JSONDecode(response.Body)
		end)
		if decodedOk and type(data) == "table" and data.ok then
			local leaderstats = player:FindFirstChild("leaderstats")
			local milesValue = leaderstats and leaderstats:FindFirstChild("R1zzMiles")
			if milesValue and milesValue:IsA("IntValue") then
				milesValue.Value = tonumber(data.balance) or milesValue.Value
			end
			player:SetAttribute("R1zzTier", tostring(data.tier or "Silver"))
			return true
		end
	end

	return false
end

Players.PlayerAdded:Connect(function(player)
	task.spawn(syncPlayerMiles, player)
end)

for _, player in ipairs(Players:GetPlayers()) do
	task.spawn(syncPlayerMiles, player)
end
