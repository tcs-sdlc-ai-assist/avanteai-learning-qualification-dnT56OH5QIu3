using Microsoft.EntityFrameworkCore;
using Backend.Data;
using Backend.DTOs;
using Backend.Exceptions;
using Backend.Models;

namespace Backend.Services;

public interface IPolicyVersioningService
{
    Task CreateVersionAsync(int policyId);
    Task<List<PolicyVersionResponseDto>> GetVersionsAsync(int policyId);
}

public class PolicyVersioningService : IPolicyVersioningService
{
    private readonly AppDbContext _context;

    public PolicyVersioningService(AppDbContext context)
    {
        _context = context;
    }

    public async Task CreateVersionAsync(int policyId)
    {
        await using var transaction = await _context.Database.BeginTransactionAsync();

        try
        {
            var policy = await _context.Policies
                .FirstOrDefaultAsync(p => p.Id == policyId);

            if (policy is null)
            {
                throw new NotFoundException($"Policy with id {policyId} not found.");
            }

            var version = new PolicyVersion
            {
                PolicyId = policy.Id,
                Version = policy.CurrentVersion,
                Rules = policy.Rules,
                CreatedAt = DateTime.UtcNow
            };

            _context.PolicyVersions.Add(version);

            policy.CurrentVersion++;
            policy.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }

    public async Task<List<PolicyVersionResponseDto>> GetVersionsAsync(int policyId)
    {
        var versions = await _context.PolicyVersions
            .Where(pv => pv.PolicyId == policyId)
            .OrderByDescending(pv => pv.Version)
            .AsNoTracking()
            .ToListAsync();

        return versions.Select(v => new PolicyVersionResponseDto
        {
            Id = v.Id,
            PolicyId = v.PolicyId,
            Version = v.Version,
            Rules = v.Rules,
            CreatedAt = v.CreatedAt
        }).ToList();
    }
}
