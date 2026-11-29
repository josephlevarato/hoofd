using Hoofd.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;


namespace Hoofd.Controllers;

[ApiController]
[Route("horses")]
public class HorseController(UserManager<Horse> userManager) : ControllerBase
{
    [Authorize]
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var horse = await userManager.GetUserAsync(User);
        return horse is null
            ? Unauthorized()
            : Ok(new { horse.Id, horse.Email, horse.Birthday });
    }
}