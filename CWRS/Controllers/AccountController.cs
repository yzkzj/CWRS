using CWRS.Models;
using Microsoft.AspNetCore.Mvc;

namespace CWRS.Controllers;

public class AccountController : Controller
{
    [HttpGet]
    public IActionResult Login()
    {
        ViewData["AccountName"] = HttpContext.Session.GetString("AccountName");
        return View();
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public IActionResult Login(LoginViewModel model)
    {
        if (!ModelState.IsValid)
        {
            return View(model);
        }

        HttpContext.Session.SetString("AccountName", model.Email);
        TempData["FormMessage"] = "Form submitted. This demo does not authenticate accounts.";
        return RedirectToAction(nameof(Login));
    }

    [HttpGet]
    public IActionResult Signup()
    {
        ViewData["AccountName"] = HttpContext.Session.GetString("AccountName");
        return View();
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public IActionResult Signup(SignupViewModel model)
    {
        if (!ModelState.IsValid)
        {
            return View(model);
        }

        HttpContext.Session.SetString("AccountName", model.Name);
        TempData["FormMessage"] = "Form submitted. This demo does not create accounts.";
        return RedirectToAction(nameof(Signup));
    }
}
