using FluentValidation;
using Hoofd.Models;
using Hoofd.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace Hoofd.Controllers;

public record InterestRequest(string Name);

[ApiController]
[Route("horses")]
public class HorseController : ControllerBase
{

    private readonly UserManager<Horse> _userManager;
    private readonly ProfileService _profileService;

    public HorseController(UserManager<Horse> manager, ProfileService service)
    {
        _userManager = manager;
        _profileService = service;
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var horse = await _userManager.GetUserAsync(User);
        return horse is null
            ? Unauthorized()
            : Ok(new { horse.Id, horse.Email, horse.Birthday, horse.Profile });
    }

    [Authorize]
    [HttpPost("profile")]
    [ProducesResponseType(typeof(ProfileResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> CreateProfile(
        [FromForm] ProfileRequest request,
        IValidator<ProfileRequest> validator
    )
    {
        var horse = await _userManager.GetUserAsync(User);

        if (horse is null)
            return Unauthorized();

        var validation = await validator.ValidateAsync(request);
        if (!validation.IsValid)
            return ValidationProblem(new ValidationProblemDetails(validation.ToDictionary()));

        var (status, profile) = await _profileService.CreateProfile(request, horse.Id);

        return status switch
        {
            CreateProfileResult.Created => StatusCode(StatusCodes.Status201Created, profile),
            CreateProfileResult.AlreadyExists =>
                Problem(
                    "Your profile already exists",
                    statusCode: StatusCodes.Status409Conflict
                ),
            _ => StatusCode(StatusCodes.Status500InternalServerError)
        };
    }

    [Authorize]
    [Route("add-interest")]
    [HttpPost]
    [ProducesResponseType(StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> AddInterest(
        InterestRequest request,
        IValidator<InterestRequest> validator
    )
    {
        var horse = await _userManager.GetUserAsync(User);
        if (horse is null)
            return Unauthorized();

        var validation = await validator.ValidateAsync(request);

        if (!validation.IsValid)
            return ValidationProblem(new ValidationProblemDetails(validation.ToDictionary()));

        await _profileService.HandleInterest(request.Name, horse.Id);

        return StatusCode(StatusCodes.Status201Created);
    }

    [Authorize]
    [Route("interests")]
    [HttpGet]
    [ProducesResponseType(typeof(List<Interest>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetInterests()
    {
        var horse = await _userManager.GetUserAsync(User);
        if (horse is null)
            return Unauthorized();

        var interests = await _profileService.GetInterests(horse.Id);

        return Ok(interests);
    }

    public class CreateProfileRequestValidator : AbstractValidator<ProfileRequest>
    {    public CreateProfileRequestValidator()
        {
            var allowedGenders = new[] { "male", "female", "other" };
            var supportedTypes = new[] { "png", "jpg", "jpeg", "webp" };

            RuleFor(x => x.Username).NotEmpty().MinimumLength(6);
            RuleFor(x => x.Gender).NotEmpty().Must(x => allowedGenders.Contains(x));
            RuleFor(x => x.Picture.FileName).NotNull().Must(x =>
            {
                string extension = Path.GetExtension(x).TrimStart('.').ToLowerInvariant();
                return supportedTypes.Contains(extension);
            });
            RuleFor(x => x.Picture.ContentType).NotNull().Must(x => x.StartsWith("image/"));
            RuleFor(x => x.City).NotEmpty();
            RuleFor(x => x.Country).NotEmpty();
        }
    }
}

public class AddInterestRequestValidator : AbstractValidator<InterestRequest>
{
    public AddInterestRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MinimumLength(3);
    }
}