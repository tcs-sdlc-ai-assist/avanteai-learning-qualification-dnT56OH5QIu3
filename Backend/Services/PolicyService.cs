using Microsoft.EntityFrameworkCore;
using Backend.Data;
using Backend.DTOs;
using Backend.Exceptions;
using Backend.Models;

namespace Backend.Services;

public interface IPolicyService
{
    Task<PaginatedResponseDto<PolicyResponseDto>> GetAllAsync(int page, int pageSize, int? programId);
    Task<PolicyResponseDto> GetByIdAsync(int id);
    Task<PolicyResponseDto> CreateAsync(CreatePolicyDto dto);
    Task<PolicyResponseDto> UpdateAsync(int id, UpdatePolicyDto dto);
    Task DeleteAsync(int id);
}

public class PolicyService : IPolicyService
{
    private readonly AppDbContext _context;
    private readonly IPolicyVersioningService _versioningService;

    public PolicyService(AppDbContext context, IPolicyVersioningService versioningService)
    {
        _context = context;
        _versioningService = versioningService;
    }

    public async Task<PaginatedResponseDto<PolicyResponseDto>> GetAllAsync(int page, int pageSize, int? programId)
    {
        var query = _context.Policies
            .Include(p => p.Program)
            .AsNoTracking()
            .AsQueryable();

        if (programId.HasValue)
        {
            query = query.Where(p => p.ProgramId == programId.Value);
        }

        var total = await query.CountAsync();

        var items = await query
            .OrderBy(p => p.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PaginatedResponseDto<PolicyResponseDto>
        {
            Items = items.Select(MapToDto).ToList(),
            Total = total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<PolicyResponseDto> GetByIdAsync(int id)
    {
        var policy = await _context.Policies
            .Include(p => p.Program)
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == id);

        if (policy is null)
        {
            throw new NotFoundException($"Policy with id {id} not found.");
        }

        return MapToDto(policy);
    }

    public async Task<PolicyResponseDto> CreateAsync(CreatePolicyDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Title))
        {
            throw new ValidationException("Policy title cannot be empty.");
        }

        if (string.IsNullOrWhiteSpace(dto.Rules))
        {
            throw new ValidationException("Policy rules cannot be empty.");
        }

        var titleExists = await _context.Policies
            .AnyAsync(p => p.ProgramId == dto.ProgramId && p.Title == dto.Title);

        if (titleExists)
        {
            throw new ConflictException($"A policy with the title '{dto.Title}' already exists in this program.");
        }

        var policy = new Policy
        {
            ProgramId = dto.ProgramId,
            Title = dto.Title,
            Rules = dto.Rules,
            CurrentVersion = 1,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Policies.Add(policy);
        await _context.SaveChangesAsync();

        var created = await _context.Policies
            .Include(p => p.Program)
            .AsNoTracking()
            .FirstAsync(p => p.Id == policy.Id);

        return MapToDto(created);
    }

    public async Task<PolicyResponseDto> UpdateAsync(int id, UpdatePolicyDto dto)
    {
        var policy = await _context.Policies
            .Include(p => p.Program)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (policy is null)
        {
            throw new NotFoundException($"Policy with id {id} not found.");
        }

        await _versioningService.CreateVersionAsync(id);

        policy.Title = dto.Title;
        policy.Rules = dto.Rules;
        policy.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return MapToDto(policy);
    }

    public async Task DeleteAsync(int id)
    {
        var policy = await _context.Policies
            .FirstOrDefaultAsync(p => p.Id == id);

        if (policy is null)
        {
            throw new NotFoundException($"Policy with id {id} not found.");
        }

        _context.Policies.Remove(policy);
        await _context.SaveChangesAsync();
    }

    private static PolicyResponseDto MapToDto(Policy policy)
    {
        return new PolicyResponseDto
        {
            Id = policy.Id,
            ProgramId = policy.ProgramId,
            ProgramName = policy.Program?.Name ?? string.Empty,
            Title = policy.Title,
            Rules = policy.Rules,
            CurrentVersion = policy.CurrentVersion,
            CreatedAt = policy.CreatedAt,
            UpdatedAt = policy.UpdatedAt
        };
    }
}
