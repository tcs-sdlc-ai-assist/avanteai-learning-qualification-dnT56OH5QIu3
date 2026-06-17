using Backend.Data;
using Backend.DTOs;
using Backend.Hubs;
using Backend.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace Backend.Services;

public interface INotificationService
{
    Task<List<AlertResponseDto>> GetUnreadAsync(int userId);
    Task<MarkAsReadResponseDto> MarkAsReadAsync(int userId, List<int> alertIds);
    Task SendAlertAsync(int userId, string title, string message);
}

public class NotificationService : INotificationService
{
    private readonly AppDbContext _context;
    private readonly IHubContext<NotificationHub> _hubContext;

    public NotificationService(AppDbContext context, IHubContext<NotificationHub> hubContext)
    {
        _context = context;
        _hubContext = hubContext;
    }

    public async Task<List<AlertResponseDto>> GetUnreadAsync(int userId)
    {
        return await _context.Alerts
            .AsNoTracking()
            .Where(a => a.UserId == userId && !a.IsRead)
            .OrderByDescending(a => a.Timestamp)
            .Select(a => new AlertResponseDto
            {
                Id = a.Id,
                Title = a.Title,
                Message = a.Message,
                Timestamp = a.Timestamp,
                IsRead = a.IsRead
            })
            .ToListAsync();
    }

    public async Task<MarkAsReadResponseDto> MarkAsReadAsync(int userId, List<int> alertIds)
    {
        var alerts = await _context.Alerts
            .Where(a => a.UserId == userId && alertIds.Contains(a.Id) && !a.IsRead)
            .ToListAsync();

        foreach (var alert in alerts)
        {
            alert.IsRead = true;
        }

        await _context.SaveChangesAsync();

        return new MarkAsReadResponseDto
        {
            UpdatedCount = alerts.Count
        };
    }

    public async Task SendAlertAsync(int userId, string title, string message)
    {
        var alert = new Alert
        {
            UserId = userId,
            Title = title,
            Message = message,
            Timestamp = DateTime.UtcNow,
            IsRead = false
        };

        _context.Alerts.Add(alert);
        await _context.SaveChangesAsync();

        var alertDto = new AlertResponseDto
        {
            Id = alert.Id,
            Title = alert.Title,
            Message = alert.Message,
            Timestamp = alert.Timestamp,
            IsRead = alert.IsRead
        };

        await _hubContext.Clients.Group($"user_{userId}").SendAsync("ReceiveAlert", alertDto);
    }
}
