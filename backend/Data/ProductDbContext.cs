using ForFun.Models;
using Microsoft.EntityFrameworkCore;

namespace ForFun.Data
{
    public class ProductDbContext : DbContext
    {
        public ProductDbContext(DbContextOptions<ProductDbContext> options)
            : base(options)
        {
        }

        public DbSet<Product> Products => Set<Product>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Product>(entity =>
            {
                entity.HasKey(product => product.Id);
                entity.Property(product => product.Name)
                    .IsRequired()
                    .HasMaxLength(200);
            });
        }
    }
}
