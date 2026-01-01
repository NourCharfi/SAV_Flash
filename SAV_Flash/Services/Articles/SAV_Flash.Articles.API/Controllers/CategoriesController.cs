using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SAV_Flash.Articles.API.Filters;
using SAV_Flash.Articles.Application.Interfaces;
using SAV_Flash.Shared.Common;
using SAV_Flash.Shared.DTOs.Articles;

namespace SAV_Flash.Articles.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly ICategoryService _categoryService;
    private readonly ILogger<CategoriesController> _logger;

    public CategoriesController(ICategoryService categoryService, ILogger<CategoriesController> logger)
    {
        _categoryService = categoryService;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<CategoryDto>>>> GetCategories()
    {
        try
        {
            var result = await _categoryService.GetAllCategoriesAsync();

            return Ok(new ApiResponse<List<CategoryDto>>
            {
                Success = true,
                Data = result,
                Message = "Catégories récupérées avec succès"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting categories");
            return StatusCode(500, new ApiResponse<List<CategoryDto>>
            {
                Success = false,
                Message = "Une erreur s'est produite",
                Errors = new List<string> { ex.Message }
            });
        }
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<CategoryDto>>> GetCategory(int id)
    {
        try
        {
            var result = await _categoryService.GetCategoryByIdAsync(id);

            if (result == null)
            {
                return NotFound(new ApiResponse<CategoryDto>
                {
                    Success = false,
                    Message = "Catégorie non trouvée"
                });
            }

            return Ok(new ApiResponse<CategoryDto>
            {
                Success = true,
                Data = result,
                Message = "Catégorie récupérée avec succès"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting category {Id}", id);
            return StatusCode(500, new ApiResponse<CategoryDto>
            {
                Success = false,
                Message = "Une erreur s'est produite",
                Errors = new List<string> { ex.Message }
            });
        }
    }

    [HttpPost]
    [Authorize(Roles = $"{Roles.Admin},{Roles.ResponsableSAV}")]
    public async Task<ActionResult<ApiResponse<CategoryDto>>> CreateCategory(CreateCategoryDto dto)
    {
        try
        {
            var result = await _categoryService.CreateCategoryAsync(dto);

            return CreatedAtAction(nameof(GetCategory), new { id = result.Id }, new ApiResponse<CategoryDto>
            {
                Success = true,
                Data = result,
                Message = "Catégorie créée avec succès"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating category");
            return StatusCode(500, new ApiResponse<CategoryDto>
            {
                Success = false,
                Message = "Une erreur s'est produite",
                Errors = new List<string> { ex.Message }
            });
        }
    }

    [HttpPut("{id}")]
    [Authorize(Roles = $"{Roles.Admin},{Roles.ResponsableSAV}")]
    public async Task<ActionResult<ApiResponse<CategoryDto>>> UpdateCategory(int id, UpdateCategoryDto dto)
    {
        try
        {
            var result = await _categoryService.UpdateCategoryAsync(id, dto);

            if (result == null)
            {
                return NotFound(new ApiResponse<CategoryDto>
                {
                    Success = false,
                    Message = "Catégorie non trouvée"
                });
            }

            return Ok(new ApiResponse<CategoryDto>
            {
                Success = true,
                Data = result,
                Message = "Catégorie mise à jour avec succès"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating category {Id}", id);
            return StatusCode(500, new ApiResponse<CategoryDto>
            {
                Success = false,
                Message = "Une erreur s'est produite",
                Errors = new List<string> { ex.Message }
            });
        }
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = $"{Roles.Admin},{Roles.ResponsableSAV}")]
    public async Task<ActionResult<ApiResponse<bool>>> DeleteCategory(int id)
    {
        try
        {
            var result = await _categoryService.DeleteCategoryAsync(id);

            if (!result)
            {
                return NotFound(new ApiResponse<bool>
                {
                    Success = false,
                    Message = "Catégorie non trouvée"
                });
            }

            return Ok(new ApiResponse<bool>
            {
                Success = true,
                Data = true,
                Message = "Catégorie supprimée avec succès"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting category {Id}", id);
            return StatusCode(500, new ApiResponse<bool>
            {
                Success = false,
                Message = "Une erreur s'est produite",
                Errors = new List<string> { ex.Message }
            });
        }
    }

    [HttpPost("seed")]
    [Authorize(Roles = $"{Roles.Admin},{Roles.ResponsableSAV}")]
    public async Task<ActionResult<ApiResponse<bool>>> SeedCategories()
    {
        try
        {
            var result = await _categoryService.SeedCategoriesAsync();

            return Ok(new ApiResponse<bool>
            {
                Success = true,
                Data = result,
                Message = "Catégories de test insérées avec succès"
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error seeding categories");
            return StatusCode(500, new ApiResponse<bool>
            {
                Success = false,
                Message = "Une erreur s'est produite",
                Errors = new List<string> { ex.Message }
            });
        }
    }
}


