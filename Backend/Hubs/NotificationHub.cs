namespace Backend.Hubs;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

[Authorize]
public class NotificationHub : Hub
{
    // On connect, add user to a group named by their userId claim
    public override async Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (!string.IsNullOrEmpty(userId))
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"user_{userId}");
        }
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var userId = Context.User?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        if (!string.IsNullOrEmpty(userId))
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"user_{userId}");
        }
        await base.OnDisconnectedAsync(exception);
    }

    // Server-to-client: send notification to specific user
    public async Task SendNotificationToUser(string userId, object alert)
    {
        await Clients.Group($"user_{userId}").SendAsync("ReceiveAlert", alert);
    }

    // Server-to-client: update unread count for specific user
    public async Task UpdateUnreadCount(string userId, int count)
    {
        await Clients.Group($"user_{userId}").SendAsync("UpdateUnreadCount", count);
    }
}
