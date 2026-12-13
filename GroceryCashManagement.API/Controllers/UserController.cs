using GroceryCashManagement.API.DTOs;
using GroceryCashManagement.Application.Interfaces;
using GroceryCashManagement.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GroceryCashManagement.API.Controllers
{
    [Authorize(Roles = "Admin")]
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly IUserService _userService;

        public UserController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _userService.GetAllUsersAsync();

            var response = users.Select(u => new UserResponseDto
            {
                UserID = u.UserID,
                FullName = u.FullName,
                Username = u.Username,
                RoleID = u.RoleID,
                RoleName = u.Role?.RoleName ?? ""
            }).ToList();

            return Ok(response);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetUserById(int id)
        {
            var user = await _userService.GetUserByIdAsync(id);

            if (user == null)
                return NotFound("User not found.");

            var response = new UserResponseDto
            {
                UserID = user.UserID,
                FullName = user.FullName,
                Username = user.Username,
                RoleID = user.RoleID,
                RoleName = user.Role?.RoleName ?? ""
            };

            return Ok(response);
        }

        [HttpPost]
        public async Task<IActionResult> AddUser(CreateUserRequestDto request)
        {
            var user = new User
            {
                FullName = request.FullName.Trim(),
                Username = request.Username.Trim(),
                PasswordHash = request.Password,
                RoleID = request.RoleID
            };

            try
            {
                var createdUser = await _userService.AddUserAsync(user);

                var savedUser = await _userService.GetUserByIdAsync(
                    createdUser.UserID);

                if (savedUser == null)
                    return StatusCode(500, "User was created but could not be retrieved.");

                var response = new UserResponseDto
                {
                    UserID = savedUser.UserID,
                    FullName = savedUser.FullName,
                    Username = savedUser.Username,
                    RoleID = savedUser.RoleID,
                    RoleName = savedUser.Role?.RoleName ?? ""
                };

                return CreatedAtAction(
                    nameof(GetUserById),
                    new { id = savedUser.UserID },
                    response);
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(ex.Message);
            }
            catch (DbUpdateException)
            {
                return Conflict("Could not save the user. Check the username and role.");
            }
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateUser(
            int id,
            UpdateUserRequestDto request)
        {
            var user = new User
            {
                FullName = request.FullName.Trim(),
                Username = request.Username.Trim(),
                PasswordHash = request.Password ?? "",
                RoleID = request.RoleID
            };

            try
            {
                var updatedUser = await _userService.UpdateUserAsync(id, user);

                if (updatedUser == null)
                    return NotFound("User not found.");

                return Ok("User updated successfully.");
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(ex.Message);
            }
            catch (DbUpdateException)
            {
                return Conflict("Could not update the user. Check the username and role.");
            }
        }
    }
}