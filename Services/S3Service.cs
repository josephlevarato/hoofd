using System.Net.Mime;
using Amazon.S3;
using Amazon.S3.Model;
using Amazon.S3.Util;
using Hoofd.Models;
using Microsoft.Extensions.Options;

namespace AwsS3.Api.Endpoints;

public partial class S3Service
{
    private readonly IAmazonS3 _s3Client;
    private readonly ILogger<S3Service> _logger;
    private readonly string _serviceUrl;

    private readonly string _bucketName;
    private bool _bucketReady;

    public S3Service(
        ILogger<S3Service> logger,
        IAmazonS3 s3Client,
        IOptions<S3StorageOptions> options
    )
    {
        _logger = logger;
        _s3Client = s3Client;
        _serviceUrl = options.Value.Endpoint?.AbsoluteUri.TrimEnd('/') ?? "http://localhost:9000";
        _bucketName = options.Value.Bucket;
    }

    private async Task EnsureBucketExistsAsync()
    {
        if (_bucketReady)
            return;

        if (!await AmazonS3Util.DoesS3BucketExistV2Async(_s3Client, _bucketName))
        {
            await _s3Client.PutBucketAsync(new PutBucketRequest { BucketName = _bucketName });
            _logger.LogInformation("Created S3 bucket {BucketName}", _bucketName);
        }

        _bucketReady = true;
    }

    public async Task<UploadResult> UploadFile(
        string key,
        Stream fileStream,
        string contentType
    )
    {
        await EnsureBucketExistsAsync();

        PutObjectRequest request = new()
        {
            BucketName = _bucketName,
            Key = key,
            InputStream = fileStream,
            ContentType = contentType ?? MediaTypeNames.Image.Jpeg
        };

        await _s3Client.PutObjectAsync(request);
        
        var url = $"{_serviceUrl}/{_bucketName}/{key}";
        return new UploadResult(true, url);
    }

    public async Task<Stream> GetFile(string key)
    {
        GetObjectRequest request = new()
        {
            BucketName = _bucketName,
            Key = key
        };

        var response = await _s3Client.GetObjectAsync(request);
        return response.ResponseStream;
    }

    public async Task<bool> DeleteFile(string key)
    {
        DeleteObjectRequest request = new()
        {
            BucketName = _bucketName,
            Key = key
        };

        var response = await _s3Client.DeleteObjectAsync(request);
        return response.HttpStatusCode == System.Net.HttpStatusCode.NoContent || response.HttpStatusCode == System.Net.HttpStatusCode.OK;
    }


}