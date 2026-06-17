using Microsoft.EntityFrameworkCore;
using Backend.Models;

namespace Backend.Data;

public class AppDbContext : DbContext
{
    public DbSet<User> Users { get; set; }
    public DbSet<Program> Programs { get; set; }
    public DbSet<Policy> Policies { get; set; }
    public DbSet<PolicyVersion> PolicyVersions { get; set; }
    public DbSet<Evidence> Evidences { get; set; }
    public DbSet<ExceptionRecord> ExceptionRecords { get; set; }
    public DbSet<AuditLog> AuditLogs { get; set; }
    public DbSet<Alert> Alerts { get; set; }

    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.Email).IsUnique();
        });

        // Program
        modelBuilder.Entity<Program>(entity =>
        {
            entity.HasIndex(p => p.Name).IsUnique();

            entity.HasMany(p => p.Policies)
                  .WithOne(pol => pol.Program)
                  .HasForeignKey(pol => pol.ProgramId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // Policy
        modelBuilder.Entity<Policy>(entity =>
        {
            entity.HasIndex(p => new { p.ProgramId, p.Title }).IsUnique();

            entity.HasMany(p => p.PolicyVersions)
                  .WithOne(pv => pv.Policy)
                  .HasForeignKey(pv => pv.PolicyId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // PolicyVersion
        modelBuilder.Entity<PolicyVersion>(entity =>
        {
            entity.HasIndex(pv => new { pv.PolicyId, pv.Version }).IsUnique();
        });

        // Evidence
        modelBuilder.Entity<Evidence>(entity =>
        {
            entity.HasIndex(e => new { e.EmployeeId, e.Course, e.CompletionDate, e.ProgramId }).IsUnique();

            entity.HasOne(e => e.Program)
                  .WithMany()
                  .HasForeignKey(e => e.ProgramId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Uploader)
                  .WithMany()
                  .HasForeignKey(e => e.UploadedBy)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.ExceptionRecord)
                  .WithOne(er => er.Evidence)
                  .HasForeignKey<ExceptionRecord>(er => er.EvidenceId);
        });

        // ExceptionRecord
        modelBuilder.Entity<ExceptionRecord>(entity =>
        {
            entity.Property(er => er.RowVersion).IsRowVersion();

            entity.HasOne(er => er.Reviewer)
                  .WithMany()
                  .HasForeignKey(er => er.ReviewerId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // AuditLog
        modelBuilder.Entity<AuditLog>(entity =>
        {
            entity.HasIndex(a => new { a.UserId, a.Timestamp });

            entity.HasOne(a => a.User)
                  .WithMany()
                  .HasForeignKey(a => a.UserId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // Alert
        modelBuilder.Entity<Alert>(entity =>
        {
            entity.HasIndex(a => new { a.UserId, a.IsRead });

            entity.HasOne(a => a.User)
                  .WithMany()
                  .HasForeignKey(a => a.UserId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // Seed demo users
        modelBuilder.Entity<User>().HasData(
            new User
            {
                Id = 1,
                Email = "manager@avante.ai",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("password123"),
                FullName = "Demo Manager",
                Role = UserRole.Manager
            },
            new User
            {
                Id = 2,
                Email = "qualifications@avante.ai",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("password123"),
                FullName = "Demo Qualifications",
                Role = UserRole.Qualifications
            },
            new User
            {
                Id = 3,
                Email = "sharedservices@avante.ai",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("password123"),
                FullName = "Demo Shared Services",
                Role = UserRole.SharedServices
            },
            new User
            {
                Id = 4,
                Email = "sponsor@avante.ai",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("password123"),
                FullName = "Demo Sponsor",
                Role = UserRole.Sponsor
            }
        );
    }
}
