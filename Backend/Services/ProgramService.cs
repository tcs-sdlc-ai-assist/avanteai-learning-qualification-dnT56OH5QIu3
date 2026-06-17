using Microsoft.EntityFrameworkCore;
using Backend.Data;
using Backend.DTOs;
using Backend.Exceptions;
using Backend.Models;

namespace Backend.Services;

public interface IProgramService
{
    Task<PaginatedResponseDto<ProgramResponseDto>> GetAllAsync(int page, int pageSize);
    Task<ProgramResponseDto> GetByIdAsync(int id);
    Task<ProgramResponseDto> CreateAsync(CreateProgramDto dto);
    Task<ProgramResponseDto> UpdateAsync(int id, UpdateProgramDto dto);
    Task DeleteAsync(int id);
}

public class ProgramService : IProgramService
{
    private readonly AppDbContext _context;

    public ProgramService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<PaginatedResponseDto<ProgramResponseDto>> GetAllAsync(int page, int pageSize)
    {
        var query = _context.Programs
            .Include(p => p.Policies)
            .AsNoTracking();

        var total = await query.CountAsync();

        var items = await query
            .OrderBy(p => p.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PaginatedResponseDto<ProgramResponseDto>
        {
            Items = items.Select(MapToDto).ToList(),
            Total = total,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<ProgramResponseDto> GetByIdAsync(int id)
    {
        var program = await _context.Programs
            .Include(p => p.Policies)
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Id == id);

        if (program is null)
        {
            throw new NotFoundException($"Program with id {id} not found.");
        }

        return MapToDto(program);
    }

    public async Task<ProgramResponseDto> CreateAsync(CreateProgramDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name))
        {
            throw new ValidationException("Program name cannot be empty.");
        }

        var nameExists = await _context.Programs
            .AnyAsync(p => p.Name == dto.Name);

        if (nameExists)
        {
            throw new ConflictException($"A program with the name '{dto.Name}' already exists.");
        }

        var program = new Models.Program
        {
            Name = dto.Name,
            TargetAudience = dto.TargetAudience,
            DueDate = dto.DueDate,
            Status = ProgramStatus.Active,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Programs.Add(program);
        await _context.SaveChangesAsync();

        return MapToDto(program);
    }

    public async Task<ProgramResponseDto> UpdateAsync(int id, UpdateProgramDto dto)
    {
        var program = await _context.Programs
            .Include(p => p.Policies)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (program is null)
        {
            throw new NotFoundException($"Program with id {id} not found.");
        }

        program.Name = dto.Name;
        program.TargetAudience = dto.TargetAudience;
        program.DueDate = dto.DueDate;
        program.Status = dto.Status;
        program.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return MapToDto(program);
    }

    public async Task DeleteAsync(int id)
    {
        var program = await _context.Programs
            .FirstOrDefaultAsync(p => p.Id == id);

        if (program is null)
        {
            throw new NotFoundException($"Program with id {id} not found.");
        }

        program.Status = ProgramStatus.Archived;
        program.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
    }

    private static ProgramResponseDto MapToDto(Models.Program program)
    {
        return new ProgramResponseDto
        {
            Id = program.Id,
            Name = program.Name,
            TargetAudience = program.TargetAudience,
            DueDate = program.DueDate,
            Status = program.Status,
            CreatedAt = program.CreatedAt,
            UpdatedAt = program.UpdatedAt,
            PolicyCount = program.Policies?.Count ?? 0
        };
    }
}
