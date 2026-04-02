using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public interface IInvoiceRepository
{
    Task<IEnumerable<Invoice>> GetAllAsync();
    Task<Invoice?> GetByIdAsync(int id);
    Task<Invoice> CreateAsync(Invoice invoice);
    Task<Invoice?> UpdateAsync(int id, Invoice updated);
    Task<bool> DeleteAsync(int id);
    Task<InvoiceNote> AddNoteAsync(int invoiceId, InvoiceNote note);
    Task<bool> DeleteNoteAsync(int noteId);
    Task<DashboardStats> GetDashboardStatsAsync();
}

public class DashboardStats
{
    public decimal TotalBilled { get; set; }
    public decimal TotalPaid { get; set; }
    public decimal TotalOutstanding { get; set; }
    public int OverdueCount { get; set; }
    public int TotalClients { get; set; }
    public int TotalInvoices { get; set; }
}

public class InvoiceRepository : IInvoiceRepository
{
    private readonly AppDbContext _db;
    public InvoiceRepository(AppDbContext db) => _db = db;

    public async Task<IEnumerable<Invoice>> GetAllAsync() =>
        await _db.Invoices
            .Include(i => i.Client)
            .Include(i => i.LineItems)
            .Include(i => i.InvoiceNotes)
            .OrderByDescending(i => i.CreatedAt)
            .ToListAsync();

    public async Task<Invoice?> GetByIdAsync(int id) =>
        await _db.Invoices
            .Include(i => i.Client)
            .Include(i => i.LineItems)
            .Include(i => i.InvoiceNotes)
            .FirstOrDefaultAsync(i => i.Id == id);

    public async Task<Invoice> CreateAsync(Invoice invoice)
    {
        _db.Invoices.Add(invoice);
        await _db.SaveChangesAsync();
        return await GetByIdAsync(invoice.Id) ?? invoice;
    }

    public async Task<Invoice?> UpdateAsync(int id, Invoice updated)
    {
        var existing = await _db.Invoices
            .Include(i => i.LineItems)
            .FirstOrDefaultAsync(i => i.Id == id);

        if (existing is null) return null;

        existing.InvoiceNumber = updated.InvoiceNumber;
        existing.ClientId = updated.ClientId;
        existing.IssuedDate = updated.IssuedDate;
        existing.DueDate = updated.DueDate;
        existing.Status = updated.Status;
        existing.Notes = updated.Notes;

        _db.LineItems.RemoveRange(existing.LineItems);
        existing.LineItems = updated.LineItems;

        await _db.SaveChangesAsync();
        return await GetByIdAsync(id);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var invoice = await _db.Invoices.FindAsync(id);
        if (invoice is null) return false;
        _db.Invoices.Remove(invoice);
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<InvoiceNote> AddNoteAsync(int invoiceId, InvoiceNote note)
    {
        note.InvoiceId = invoiceId;
        _db.InvoiceNotes.Add(note);
        await _db.SaveChangesAsync();
        return note;
    }

    public async Task<bool> DeleteNoteAsync(int noteId)
    {
        var note = await _db.InvoiceNotes.FindAsync(noteId);
        if (note is null) return false;
        _db.InvoiceNotes.Remove(note);
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<DashboardStats> GetDashboardStatsAsync()
    {
        var invoices = await _db.Invoices.Include(i => i.LineItems).ToListAsync();
        var totalClients = await _db.Clients.CountAsync();

        var totalBilled = invoices.Sum(i => i.Total);
        var totalPaid = invoices.Where(i => i.Status == InvoiceStatus.Paid).Sum(i => i.Total);
        var totalOutstanding = invoices
            .Where(i => i.Status == InvoiceStatus.Sent || i.Status == InvoiceStatus.Overdue)
            .Sum(i => i.Total);
        var overdueCount = invoices.Count(i => i.Status == InvoiceStatus.Overdue);

        return new DashboardStats
        {
            TotalBilled = totalBilled,
            TotalPaid = totalPaid,
            TotalOutstanding = totalOutstanding,
            OverdueCount = overdueCount,
            TotalClients = totalClients,
            TotalInvoices = invoices.Count
        };
    }
}
