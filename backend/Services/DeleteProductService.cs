using ForFun.Data;

namespace ForFun.Services
{
    public class DeleteProductService
    {
        private readonly ProductDbContext _db;

        public DeleteProductService(ProductDbContext db)
        {
            _db = db;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var product = await _db.Products.FindAsync(id);
            if (product is null)
            {
                return false;
            }

            _db.Products.Remove(product);
            await _db.SaveChangesAsync();

            return true;
        }
    }
}