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
		ProfileRequest request,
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

	public async Task<List<InterestResponse>> GetInterests(string horseId) =>
		await _context.Interests
			.AsNoTracking()
			.Where(i => i.Horses.Any(h => h.Id == horseId))
			.Select(i => new InterestResponse(i.Id, i.Name))
			.ToListAsync();


	public async Task HandleInterest(string InterestName, string horseId)
	{
		var interest = await _context.Interests.FirstOrDefaultAsync(i => i.Name == InterestName);

		if (interest is null)
		{
			interest = new Interest { Name = InterestName };
			_context.Interests.Add(interest);
			await _context.SaveChangesAsync();
		}

        var horse = await _context.Users
            .Include(h => h.Interests)
            .FirstOrDefaultAsync(h => h.Id == horseId) ?? throw new Exception("Horse not found");

        if (!horse.Interests.Any(i => i.Id == interest.Id))
		{
			horse.Interests.Add(interest);
			await _context.SaveChangesAsync();
		}
		
		return;
	}
}