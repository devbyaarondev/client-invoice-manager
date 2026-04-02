using Application.DTOs;
using Domain.Entities;
using Infrastructure.Repositories;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InvoicesController : ControllerBase
{
    private readonly IInvoiceRepository _repo;
    public InvoicesController(IInvoiceRepository repo) => _repo = repo;

    private static InvoiceDto ToDto(Invoice i) => new(
        i.Id, i.InvoiceNumber, i.ClientId,
        i.Client?.Name ?? "", i.Client?.Company ?? "",
        i.IssuedDate, i.DueDate, i.Status.ToString(), i.Notes,
        i.CreatedAt,
        i.LineItems.Select(li => new LineItemDto(li.Id, li.Description, li.Quantity, li.Rate, li.Total)).ToList(),
        i.InvoiceNotes.OrderByDescending(n => n.CreatedAt).Select(n => new InvoiceNoteDto(n.Id, n.Content, n.CreatedAt)).ToList(),
        i.Total
    );

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var invoices = await _repo.GetAllAsync();
        return Ok(invoices.Select(ToDto));
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var invoice = await _repo.GetByIdAsync(id);
        if (invoice is null) return NotFound();
        return Ok(ToDto(invoice));
    }

    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboard()
    {
        var stats = await _repo.GetDashboardStatsAsync();
        return Ok(stats);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateInvoiceDto dto)
    {
        if (!Enum.TryParse<InvoiceStatus>(dto.Status, out var status))
            return BadRequest("Invalid status value");

        var invoice = new Invoice
        {
            InvoiceNumber = dto.InvoiceNumber,
            ClientId = dto.ClientId,
            IssuedDate = dto.IssuedDate,
            DueDate = dto.DueDate,
            Status = status,
            Notes = dto.Notes,
            LineItems = dto.LineItems.Select(li => new LineItem
            {
                Description = li.Description,
                Quantity = li.Quantity,
                Rate = li.Rate
            }).ToList()
        };

        var created = await _repo.CreateAsync(invoice);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, ToDto(created));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, CreateInvoiceDto dto)
    {
        if (!Enum.TryParse<InvoiceStatus>(dto.Status, out var status))
            return BadRequest("Invalid status value");

        var updated = new Invoice
        {
            InvoiceNumber = dto.InvoiceNumber,
            ClientId = dto.ClientId,
            IssuedDate = dto.IssuedDate,
            DueDate = dto.DueDate,
            Status = status,
            Notes = dto.Notes,
            LineItems = dto.LineItems.Select(li => new LineItem
            {
                Description = li.Description,
                Quantity = li.Quantity,
                Rate = li.Rate
            }).ToList()
        };

        var result = await _repo.UpdateAsync(id, updated);
        if (result is null) return NotFound();
        return Ok(ToDto(result));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _repo.DeleteAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }

    [HttpPost("{id}/notes")]
    public async Task<IActionResult> AddNote(int id, AddNoteDto dto)
    {
        var note = new InvoiceNote { Content = dto.Content };
        var created = await _repo.AddNoteAsync(id, note);
        return Ok(new InvoiceNoteDto(created.Id, created.Content, created.CreatedAt));
    }

    [HttpDelete("{id}/notes/{noteId}")]
    public async Task<IActionResult> DeleteNote(int id, int noteId)
    {
        var deleted = await _repo.DeleteNoteAsync(noteId);
        if (!deleted) return NotFound();
        return NoContent();
    }
}
