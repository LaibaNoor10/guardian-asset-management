using Guardian.App.Database.Data;
using Guardian.App.Manager.Repositories;
using Guardian.App.Manager.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Guardian.App.Entities.Models;
using QuestPDF.Drawing;
using QuestPDF.Infrastructure;
using System.IdentityModel.Tokens.Jwt;
using System.Threading.RateLimiting;


var builder = WebApplication.CreateBuilder(args);
var jwtSettings = builder.Configuration.GetSection("Jwt");
var jwtKey = jwtSettings["Key"] ?? throw new InvalidOperationException("JWT Key is missing.");
var jwtIssuer = jwtSettings["Issuer"] ?? throw new InvalidOperationException("JWT Issuer is missing.");
var jwtAudience = jwtSettings["Audience"] ?? throw new InvalidOperationException("JWT Audience is missing.");

// Register Roboto fonts
var fontsPath = Path.Combine(builder.Environment.ContentRootPath, "Fonts");
FontManager.RegisterFontFromFile(Path.Combine(fontsPath, "Roboto-Regular.ttf"));
FontManager.RegisterFontFromFile(Path.Combine(fontsPath, "Roboto-Bold.ttf"));
FontManager.RegisterFontFromFile(Path.Combine(fontsPath, "Roboto-Medium.ttf"));

// Add services to the container.
builder.Services.AddScoped<DapperContext>();

builder.Services.AddScoped<IAssetRepository, AssetRepository>();
builder.Services.AddScoped<IAuthRepository, AuthRepository>();
builder.Services.AddScoped<IBillingRepository, BillingRepository>();
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddScoped<IDashboardRepository, DashboardRepository>();
builder.Services.AddScoped<ISecurityRepository, SecurityRepository>();
builder.Services.AddScoped<IPdfService, PdfService>();
QuestPDF.Settings.License = LicenseType.Community;
builder.Services.AddControllers();

//JWT Authentication
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
}).AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer=true,
        ValidateAudience=true,
        ValidateLifetime=true,
        ValidateIssuerSigningKey=true,

        ValidIssuer = jwtIssuer,
        ValidAudience = jwtAudience,

        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
    };
    options.Events = new JwtBearerEvents
    {
        OnTokenValidated = async context =>
        {
            var securityRepository = context.HttpContext.RequestServices.GetRequiredService<ISecurityRepository>();

            var jti =  context.Principal?.FindFirst(JwtRegisteredClaimNames.Jti)?.Value;

            if (string.IsNullOrEmpty(jti))
            {
                context.Fail("Token identifier missing.");
                return;
            }

            try
            {
                if (securityRepository.IsTokenRevoked(jti))
                {
                    context.Fail("Token has been revoked.");
                }
            }
            catch
            {
                // Fail closed if the revocation check fails.
                context.Fail("Unable to validate token status.");
            }

        }
    };
});


//Register the rate limiter
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    options.AddPolicy("AuthRateLimit", httpContext => 
    RateLimitPartition.GetFixedWindowLimiter(partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
    factory: _ => new FixedWindowRateLimiterOptions
    {
        PermitLimit = 5,
        Window = TimeSpan.FromMinutes(1),
        QueueLimit = 0,
        AutoReplenishment = true
    }));
});

//Enable CORS in ASP.NET
builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactPolicy", policy =>
    {
        policy
            .WithOrigins("http://localhost:5173") //Vite React runs by default on: 5173
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

//Email Settings Configuration
builder.Services.Configure<EmailSettings>(builder.Configuration.GetSection("EmailSettings"));

// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddAuthorization();


var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseCors("ReactPolicy");

app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
