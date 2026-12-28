namespace Hoofd.Models;

public record ProfileResponse(
    int Id,
    string Username,
    string Picture,
    string Biography,
    int BodyHeight,
    int BodyWidth,
    string Gender,
    string City,
    string Country
)
{
    public static ProfileResponse FromEntity(Profile profile) => new(
        profile.Id,
        profile.Username,
        profile.Picture,
        profile.Biography,
        profile.BodyHeight,
        profile.BodyWidth,
        profile.Gender,
        profile.City,
        profile.Country
    );
}
