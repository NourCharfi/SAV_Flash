using Microsoft.EntityFrameworkCore;
using SAV_Flash.Articles.Application.Interfaces;
using SAV_Flash.Articles.Domain.Entities;
using SAV_Flash.Articles.Infrastructure.Data;
using SAV_Flash.Shared.DTOs.Articles;

namespace SAV_Flash.Articles.Infrastructure.Services;

public class CategoryService : ICategoryService
{
    private readonly ArticlesDbContext _context;

    public CategoryService(ArticlesDbContext context)
    {
        _context = context;
    }

    public async Task<List<CategoryDto>> GetAllCategoriesAsync()
    {
        return await _context.Categories
            .OrderBy(c => c.Name)
            .Select(c => new CategoryDto
            {
                Id = c.Id,
                Name = c.Name,
                Description = c.Description,
                CreatedAt = c.CreatedAt,
                ArticlesCount = c.Articles.Count
            })
            .ToListAsync();
    }

    public async Task<CategoryDto?> GetCategoryByIdAsync(int id)
    {
        var category = await _context.Categories
            .Include(c => c.Articles)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (category == null)
        {
            return null;
        }

        return new CategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            CreatedAt = category.CreatedAt,
            ArticlesCount = category.Articles.Count
        };
    }

    public async Task<CategoryDto> CreateCategoryAsync(CreateCategoryDto dto)
    {
        var category = new Category
        {
            Name = dto.Name,
            Description = dto.Description
        };

        _context.Categories.Add(category);
        await _context.SaveChangesAsync();

        return new CategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            CreatedAt = category.CreatedAt,
            ArticlesCount = 0
        };
    }

    public async Task<CategoryDto?> UpdateCategoryAsync(int id, UpdateCategoryDto dto)
    {
        var category = await _context.Categories.FindAsync(id);

        if (category == null)
        {
            return null;
        }

        category.Name = dto.Name;
        category.Description = dto.Description;

        await _context.SaveChangesAsync();

        return new CategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            CreatedAt = category.CreatedAt,
            ArticlesCount = category.Articles.Count
        };
    }

    public async Task<bool> DeleteCategoryAsync(int id)
    {
        var category = await _context.Categories.FindAsync(id);

        if (category == null)
        {
            return false;
        }

        _context.Categories.Remove(category);
        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<bool> SeedCategoriesAsync()
    {
        var categories = new List<Category>
        {
            new Category { Name = "Téléphones", Description = "Téléphones mobiles et accessoires" },
            new Category { Name = "Ordinateurs", Description = "Ordinateurs portables et de bureau" },
            new Category { Name = "Tablettes", Description = "Tablettes et accessoires" },
            new Category { Name = "Audio", Description = "Casques, enceintes et accessoires audio" },
            new Category { Name = "Périphériques", Description = "Souris, claviers et autres périphériques" }
        };

        foreach (var category in categories)
        {
            if (!await _context.Categories.AnyAsync(c => c.Name == category.Name))
            {
                _context.Categories.Add(category);
            }
        }

        await _context.SaveChangesAsync();

        // Assigner une catégorie par défaut aux articles sans catégorie
        var defaultCategory = await _context.Categories.FirstOrDefaultAsync(c => c.Name == "Téléphones");
        if (defaultCategory != null)
        {
            var articlesWithoutCategory = await _context.Articles
                .Where(a => a.CategoryId == 0 || !_context.Categories.Any(c => c.Id == a.CategoryId))
                .ToListAsync();

            foreach (var article in articlesWithoutCategory)
            {
                article.CategoryId = defaultCategory.Id;
            }

            await _context.SaveChangesAsync();
        }

        return true;
    }
}


