namespace Hoofd.Models;

public class Interest
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public List<Horse> Horses { get; set; } = [];
}
