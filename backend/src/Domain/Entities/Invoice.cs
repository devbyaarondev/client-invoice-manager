namespace Domain.Entities;

public enum InvoiceStatus
{
    Draft,
    Sent,
    Paid,
    Overdue
}

public class Invoice
{
    public int Id { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public int ClientId { get; set; }
    public Client Client { get; set; } = null!;
    public DateTime IssuedDate { get; set; } = DateTime.UtcNow;
    public DateTime DueDate { get; set; }
    public InvoiceStatus Status { get; set; } = InvoiceStatus.Draft;
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public ICollection<LineItem> LineItems { get; set; } = new List<LineItem>();
    public ICollection<InvoiceNote> InvoiceNotes { get; set; } = new List<InvoiceNote>();
    public decimal Total => LineItems.Sum(li => li.Quantity * li.Rate);
}
