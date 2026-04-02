using Application.DTOs;
using Domain.Entities;
using Infrastructure.Repositories;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ClientsController : ControllerBase
{
    private readonly IClientRepository _repo;
    public ClientsController(IClientRepository repo) => _repo = repo;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var clients = await _repo.GetAllAsync();
        var dtos = clients.Select(c => new ClientDto(
            c.Id, c.Name, c.Company, c.Email, c.Phone, c.Address, c.CreatedAt,
            c.Invoices.Count
        ));
        return Ok(dtos);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var client = await _repo.GetByIdAsync(id);
        if (client is null) return NotFound();
        return Ok(new ClientDto(
            client.Id, client.Name, client.Company, client.Email,
            client.Phone, client.Address, client.CreatedAt, client.Invoices.Count
        ));
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateClientDto dto)
    {
        var client = new Client
        {
            Name = dto.Name,
            Company = dto.Company,
            Email = dto.Email,
            Phone = dto.Phone,
            Address = dto.Address
        };
        var created = await _repo.CreateAsync(client);
        return CreatedAtAction(nameof(GetById), new { id = created.Id },
            new ClientDto(created.Id, created.Name, created.Company, created.Email,
                created.Phone, created.Address, created.CreatedAt, 0));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, CreateClientDto dto)
    {
        var updated = new Client
        {
            Name = dto.Name,
            Company = dto.Company,
            Email = dto.Email,
            Phone = dto.Phone,
            Address = dto.Address
        };
        var result = await _repo.UpdateAsync(id, updated);
        if (result is null) return NotFound();
        return Ok(new ClientDto(result.Id, result.Name, result.Company, result.Email,
            result.Phone, result.Address, result.CreatedAt, result.Invoices.Count));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _repo.DeleteAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }
}
