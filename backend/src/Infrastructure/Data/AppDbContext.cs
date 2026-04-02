using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Client> Clients => Set<Client>();
    public DbSet<Invoice> Invoices => Set<Invoice>();
    public DbSet<LineItem> LineItems => Set<LineItem>();
    public DbSet<InvoiceNote> InvoiceNotes => Set<InvoiceNote>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Client>(e =>
        {
            e.HasKey(c => c.Id);
            e.Property(c => c.Name).IsRequired().HasMaxLength(200);
            e.Property(c => c.Email).IsRequired().HasMaxLength(200);
            e.HasMany(c => c.Invoices)
             .WithOne(i => i.Client)
             .HasForeignKey(i => i.ClientId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Invoice>(e =>
        {
            e.HasKey(i => i.Id);
            e.Property(i => i.InvoiceNumber).IsRequired().HasMaxLength(50);
            e.Property(i => i.Status).HasConversion<string>();
            e.Ignore(i => i.Total);
            e.HasMany(i => i.LineItems)
             .WithOne(li => li.Invoice)
             .HasForeignKey(li => li.InvoiceId)
             .OnDelete(DeleteBehavior.Cascade);
            e.HasMany(i => i.InvoiceNotes)
             .WithOne(n => n.Invoice)
             .HasForeignKey(n => n.InvoiceId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<LineItem>(e =>
        {
            e.HasKey(li => li.Id);
            e.Property(li => li.Description).IsRequired().HasMaxLength(500);
            e.Property(li => li.Quantity).HasPrecision(18, 2);
            e.Property(li => li.Rate).HasPrecision(18, 2);
            e.Ignore(li => li.Total);
        });

        modelBuilder.Entity<InvoiceNote>(e =>
        {
            e.HasKey(n => n.Id);
            e.Property(n => n.Content).IsRequired().HasMaxLength(2000);
        });
    }
}
