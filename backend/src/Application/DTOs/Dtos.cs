namespace Application.DTOs;

public record ClientDto(
    int Id,
    string Name,
    string Company,
    string Email,
    string Phone,
    string? Address,
    DateTime CreatedAt,
    int InvoiceCount
);

public record CreateClientDto(
    string Name,
    string Company,
    string Email,
    string Phone,
    string? Address
);

public record LineItemDto(
    int Id,
    string Description,
    decimal Quantity,
    decimal Rate,
    decimal Total
);

public record CreateLineItemDto(
    string Description,
    decimal Quantity,
    decimal Rate
);

public record InvoiceNoteDto(
    int Id,
    string Content,
    DateTime CreatedAt
);

public record InvoiceDto(
    int Id,
    string InvoiceNumber,
    int ClientId,
    string ClientName,
    string ClientCompany,
    DateTime IssuedDate,
    DateTime DueDate,
    string Status,
    string? Notes,
    DateTime CreatedAt,
    List<LineItemDto> LineItems,
    List<InvoiceNoteDto> InvoiceNotes,
    decimal Total
);

public record CreateInvoiceDto(
    string InvoiceNumber,
    int ClientId,
    DateTime IssuedDate,
    DateTime DueDate,
    string Status,
    string? Notes,
    List<CreateLineItemDto> LineItems
);

public record AddNoteDto(string Content);
