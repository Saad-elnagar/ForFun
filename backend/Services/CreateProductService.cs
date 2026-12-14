using ForFun.Data;
using ForFun.Models;

namespace ForFun.Services
{
    public class CreateProductService
    {
        private readonly ProductDbContext _db;

        public CreateProductService(ProductDbContext db)
        {
            _db = db;
        }

        public async Task<Product> CreateAsync(string name)
        {
            var product = new Product { Name = name.Trim() };
            _db.Products.Add(product);
            await _db.SaveChangesAsync();

            return product;
        }
    }
}
