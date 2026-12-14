using ForFun.Data;
using ForFun.Models;
using ForFun.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ForFun.Controller
{
    [ApiController]
    [Route("[controller]")]
    public class ProductController : ControllerBase
    {
        private readonly ProductDbContext _db;
        private readonly CreateProductService _createProductService;
        private readonly DeleteProductService _deleteProductService;

        public ProductController(
            ProductDbContext db,
            CreateProductService createProductService,
            DeleteProductService deleteProductService)
        {
            _db = db;
            _createProductService = createProductService;
            _deleteProductService = deleteProductService;
        }

        [HttpGet("GetAll")]
        public async Task<ActionResult<List<Product>>> GetAll()
        {
            return await _db.Products.AsNoTracking().ToListAsync();
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<Product>> GetById(int id)
        {
            var product = await _db.Products.AsNoTracking()
                .FirstOrDefaultAsync(product => product.Id == id);

            return product is null ? NotFound() : Ok(product);
        }
        [HttpPost]
        public async Task<ActionResult<Product>> Create([FromBody] Product product)
        {
            var createdProduct = await _createProductService.CreateAsync(product.Name);
            return CreatedAtAction(nameof(GetById), new { id = createdProduct.Id }, createdProduct);
            
        }


        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            return await _deleteProductService.DeleteAsync(id)
                ? NoContent()
                : NotFound();
        }
    }
}