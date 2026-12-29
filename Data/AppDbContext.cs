using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Hoofd.Models;

public class AppDbContext : IdentityDbContext<Horse>
{
    public DbSet<Profile> Profiles => Set<Profile>();
    public DbSet<Interest> Interests => Set<Interest>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b); // must be called first

        b.Entity<Horse>().ToTable("horses");

        b.Entity<Horse>()
            .HasOne(h => h.Profile)
            .WithOne(p => p.Horse)
            .HasForeignKey<Profile>(p => p.HorseId)
            .OnDelete(DeleteBehavior.Cascade);

        b.Entity<Horse>()
            .HasMany(h => h.Interests)
            .WithMany(i => i.Horses);
    }

    public AppDbContext(DbContextOptions<AppDbContext> options) :
        base(options)
    { }
}
