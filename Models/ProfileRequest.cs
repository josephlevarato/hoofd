namespace Hoofd.Models;

public class CreateProfileRequest
{
    public required string Username { get; set; }
    public required IFormFile Picture { get; set; }
    public required string Biography { get; set; }
    public required int BodyHeight { get; set; }
    public required int BodyWidth { get; set; }
    public required string Gender { get; set; }
    public required string City { get; set; }
    public required string Country { get; set; }
}

public class UpdateProfileRequest
{
    public required string Username { get; set; }
    public IFormFile? Picture { get; set; }
    public required string Biography { get; set; }
    public required int BodyHeight { get; set; }
    public required int BodyWidth { get; set; }
    public required string Gender { get; set; }
    public required string City { get; set; }
    public required string Country { get; set; }
}
