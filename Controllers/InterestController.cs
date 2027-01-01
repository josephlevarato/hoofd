using FluentValidation;
using Hoofd.Models;
using Hoofd.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Hoofd.Controllers;

public record InterestRequest(string Name);

[ApiController]
[Route("interests")]
public class InterestController : ControllerBase
{
    private const int DefaultLimit = 20;
    private const int MaxLimit = 50;

    private readonly UserManager<Horse> _userManager;
    private readonly AppDbContext _context;
    private readonly ProfileService _profileService;

    public InterestController(
        UserManager<Horse> manager,
        AppDbContext context,
        ProfileService profileService
    )
    {
        _userManager = manager;
        _context = context;
        _profileService = profileService;
    }

    [Authorize]
    [HttpGet]
    [ProducesResponseType(typeof(List<InterestResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> All(
        [FromQuery] string? name,
        [FromQuery] int limit = DefaultLimit,
        CancellationToken ct = default
    )
    {
        var take = Math.Clamp(limit, 1, MaxLimit);

        IQueryable<Interest> query = _context.Interests.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(name))
        {
            var pattern = $"%{ProfileService.EscapeLikePattern(name.Trim())}%";
            query = query.Where(i => EF.Functions.ILike(i.Name, pattern, "\\"));
        }

        var interests = await query
            .OrderBy(i => i.Name)
            .Take(take)
            .Select(i => new InterestResponse(i.Id, i.Name))
            .ToListAsync(ct);

        return Ok(interests);
    }

    [Authorize]
    [HttpPost]
    [ProducesResponseType(typeof(InterestResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> AddInterest(
        InterestRequest request,
        IValidator<InterestRequest> validator,
        CancellationToken ct = default
    )
    {
        var horse = await _userManager.GetUserAsync(User);
        if (horse is null)
            return Unauthorized();

        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid)
            return ValidationProblem(new ValidationProblemDetails(validation.ToDictionary()));

        var interest = await _profileService.HandleInterest(request.Name, horse.Id, ct);

        return StatusCode(StatusCodes.Status201Created, interest);
    }

    public class AddInterestRequestValidator : AbstractValidator<InterestRequest>
    {
        public AddInterestRequestValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty()
                .MaximumLength(100)
                .Must(name => name.Trim().Length >= 3)
                .WithMessage("Interest name must be at least 3 characters.");
        }
    }
}