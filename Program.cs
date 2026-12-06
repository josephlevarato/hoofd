using Amazon.Runtime;
using Amazon.S3;
using AwsS3.Api.Endpoints;
using FluentValidation;
using Hoofd;
using Hoofd.Models;
using Hoofd.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers(o => o.Conventions.Add(new RoutePrixConvention("api")));
builder.Services.AddOpenApi();
builder.Services.AddValidatorsFromAssemblyContaining<Program>();

builder.Services.AddDbContext<AppDbContext>(options =>
    options
        .UseNpgsql(builder.Configuration.GetConnectionString("Default"))
        .UseSnakeCaseNamingConvention());

builder.Services.AddAuthorization();
builder.Services.AddIdentityApiEndpoints<Horse>()
    .AddEntityFrameworkStores<AppDbContext>();

builder.Services.ConfigureApplicationCookie(options =>
{
   options.Cookie.Name = "hoofd.auth";
   options.Cookie.HttpOnly = true;
   options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
   options.Cookie.SameSite = SameSiteMode.Lax;
   options.ExpireTimeSpan = TimeSpan.FromDays(2);
   options.SlidingExpiration = true;

   // Return 401/403 instead of redirect.
    options.Events.OnRedirectToLogin = ctx =>
    {
        ctx.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return Task.CompletedTask;
    };

    options.Events.OnRedirectToAccessDenied = ctx =>
    {
        ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    };
});

builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins("http://localhost:5173")
    .AllowCredentials()
    .AllowAnyHeader()
    .AllowAnyMethod()
));

builder.Services.Configure<S3StorageOptions>(
    builder.Configuration.GetSection("S3")
);

builder.Services.AddSingleton<IAmazonS3>(sp =>
{
    var options = sp.GetRequiredService<IOptions<S3StorageOptions>>().Value;

    if (string.IsNullOrWhiteSpace(options.AccessKey) ||
        string.IsNullOrWhiteSpace(options.SecretKey))
    {
        throw new InvalidOperationException(
            "S3 credentials are missing. Configure S3:AccessKey and S3:SecretKey " +
            "(user secrets or environment variables)."
        );
    }

    var config = new AmazonS3Config
    {
        ServiceURL = options.Endpoint?.AbsoluteUri.TrimEnd('/') ?? "http://localhost:9000",
        ForcePathStyle = true, // required by RustFS/MinIO-style endpoints
        AuthenticationRegion = options.Region
    };

    return new AmazonS3Client(
        new BasicAWSCredentials(options.AccessKey, options.SecretKey),
        config
    );
});

builder.Services.AddScoped<S3Service>();
builder.Services.AddScoped<ProfileService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();