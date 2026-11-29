namespace Hoofd.Models;

public class Profile
{
    public int Id { get; set; }
    public string Picture { get; set; }
    public string Biography { get; set; } = string.Empty;
    public int BodyHeight { get; set; }
    public int BodyWidth { get; set; }
    public string Gender { get; set; }
    public string City { get; set; }
    public string Country { get; set; }

    // Foreign key to the owning Horse (IdentityUser.Id is a string)
    public string HorseId { get; set; } = null!;
    public Horse Horse { get; set; } = null!;
}
