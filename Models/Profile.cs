namespace Hoofd.Models;

public class Profile
{
    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Picture { get; set; } = string.Empty;
    public string Biography { get; set; } = string.Empty;
    public int BodyHeight { get; set; }
    public int BodyWidth { get; set; }
    public string Gender { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;

    public string HorseId { get; set; } = null!;
    public Horse Horse { get; set; } = null!;
}
