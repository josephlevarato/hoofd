namespace Hoofd.Models;

public class S3StorageOptions
{
    public Uri? Endpoint { get; set; }

    public string Region { get; set; } = "eu-west-1";

    public string Bucket { get; set; } = "media";

    public bool UseInstanceProfile { get; set; }

    public string? AssumeRoleArn { get; set; }

    public string? AccessKey { get; set; }

    public string? SecretKey { get; set; }
}