using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

public interface IClientRepository
{
    Task<IEnumerable<Client>> GetAllAsync();
    Task<Client?> GetByIdAsync(int id);
    Task<Client> CreateAsync(Client client);
    Task<Client?> UpdateAsync(int id, Client updated);
    Task<bool> DeleteAsync(int id);
}

public class ClientRepository : IClientRepository
{
    private readonly AppDbContext _db;
    public ClientRepository(AppDbContext db) => _db = db;

    public async Task<IEnumerable<Client>> GetAllAsync() =>
        await _db.Clients.Include(c => c.Invoices).OrderBy(c => c.Name).ToListAsync();

    public async Task<Client?> GetByIdAsync(int id) =>
        await _db.Clients.Include(c => c.Invoices).FirstOrDefaultAsync(c => c.Id == id);

    public async Task<Client> CreateAsync(Client client)
    {
        _db.Clients.Add(client);
        await _db.SaveChangesAsync();
        return client;
    }

    public async Task<Client?> UpdateAsync(int id, Client updated)
    {
        var existing = await _db.Clients.FindAsync(id);
        if (existing is null) return null;

        existing.Name = updated.Name;
        existing.Company = updated.Company;
        existing.Email = updated.Email;
        existing.Phone = updated.Phone;
        existing.Address = updated.Address;

        await _db.SaveChangesAsync();
        return existing;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var client = await _db.Clients.FindAsync(id);
        if (client is null) return false;
        _db.Clients.Remove(client);
        await _db.SaveChangesAsync();
        return true;
    }
}
