using AwsS3.Api.Endpoints;
using Hoofd.Models;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Hoofd.Services;

public record InterestResponse(int Id, string Name);

public class ProfileService
{
	private readonly AppDbContext _context;
	private readonly S3Service _s3Service;

	public ProfileService(AppDbContext context, S3Service service)
	{
		_context = context;
		_s3Service = service;
	}

	public async Task<(CreateProfileResult Status, ProfileResponse? Profile)> CreateProfile(
		CreateProfileRequest request,
		string horseId
	)
	{

		// Check if profile already exists
		if (await _context.Profiles.AnyAsync(p => p.HorseId == horseId))
			return (CreateProfileResult.AlreadyExists, null);

		await using var stream = request.Picture.OpenReadStream();

		string extension = Path.GetExtension(request.Picture.FileName).TrimStart('.').ToLowerInvariant();

		UploadResult uploadResult = await _s3Service.UploadFile(
			$"{horseId}/profile.{extension}",
			stream,
			request.Picture.ContentType
		);

		if (!uploadResult.Success)
			throw new Exception(uploadResult.ErrorMessage);

		var profile = new Profile
		{
			HorseId = horseId,
			Username = request.Username,
			Picture = uploadResult.Url!,
			Biography = request.Biography,
			BodyHeight = request.BodyHeight,
			BodyWidth = request.BodyWidth,
			Gender = request.Gender,
			City = request.City,
			Country = request.Country
		};

		_context.Profiles.Add(profile);

		try
		{
			await _context.SaveChangesAsync();
		}
		catch (DbUpdateException ex)
			when (ex.InnerException is PostgresException
				{ SqlState: PostgresErrorCodes.UniqueViolation })
		{
			// Lost the race between AnyAsync and SaveChanges.
			return (CreateProfileResult.AlreadyExists, null);
		}

		return (CreateProfileResult.Created, ProfileResponse.FromEntity(profile));
	}

	public async Task<ProfileResponse?> UpdateProfile(
		UpdateProfileRequest request,
		string horseId
	)
	{
		var profile = await _context.Profiles.FirstOrDefaultAsync(p => p.HorseId == horseId);

		if (profile is null)
			return null;

		if (request.Picture is not null)
		{
			await using var stream = request.Picture?.OpenReadStream();

			string? extension = Path.GetExtension(request.Picture?.FileName)?.TrimStart('.').ToLowerInvariant();

		{
			UploadResult uploadResult = await _s3Service.UploadFile(
				$"{horseId}/profile.{extension}",
				stream!,
				request.Picture!.ContentType
			);

			if (!uploadResult.Success)
				throw new Exception(uploadResult.ErrorMessage);

			profile.Picture = uploadResult.Url!;
		}
		}

		profile.Username = request.Username;
		profile.Biography = request.Biography;
		profile.BodyHeight = request.BodyHeight;
		profile.BodyWidth = request.BodyWidth;
		profile.Gender = request.Gender;
		profile.City = request.City;
		profile.Country = request.Country;

		await _context.SaveChangesAsync();

		return ProfileResponse.FromEntity(profile);
	}

	public async Task<List<InterestResponse>> GetInterests(string horseId) =>
		await _context.Interests
			.AsNoTracking()
			.Where(i => i.Horses.Any(h => h.Id == horseId))
			.Select(i => new InterestResponse(i.Id, i.Name))
			.ToListAsync();


	public async Task<InterestResponse> HandleInterest(
		string interestName,
		string horseId,
		CancellationToken ct = default
	)
	{
		var trimmedName = interestName.Trim();
		var escapedName = EscapeLikePattern(trimmedName);

		var interest = await _context.Interests
			.FirstOrDefaultAsync(i => EF.Functions.ILike(i.Name, escapedName, "\\"), ct);

		if (interest is null)
		{
			interest = new Interest { Name = trimmedName };
			_context.Interests.Add(interest);
			await _context.SaveChangesAsync(ct);
		}

		var horse = await _context.Users
			.Include(h => h.Interests)
			.FirstOrDefaultAsync(h => h.Id == horseId, ct) ?? throw new Exception("Horse not found");

		if (!horse.Interests.Any(i => i.Id == interest.Id))
		{
			horse.Interests.Add(interest);
			await _context.SaveChangesAsync(ct);
		}

		return new InterestResponse(interest.Id, interest.Name);
	}

	public static string EscapeLikePattern(string value) =>
		value
			.Replace("\\", "\\\\")
			.Replace("%", "\\%")
			.Replace("_", "\\_");

    public async Task RemoveInterest(int interestId, string horseId)
    {
        var interest = await _context.Interests.FirstOrDefaultAsync(i => i.Id == interestId);

        if (interest is null)
        {
            return;
        }

        var horse = await _context.Users
            .Include(h => h.Interests)
            .FirstOrDefaultAsync(h => h.Id == horseId) ?? throw new Exception("Horse not found");

        if (!horse.Interests.Any(i => i.Id == interest.Id))
        {
            return;
        }

        horse.Interests.Remove(interest);
        await _context.SaveChangesAsync();
    }
}