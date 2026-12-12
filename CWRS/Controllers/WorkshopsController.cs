using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.EntityFrameworkCore;
using CWRS.Models;

namespace CWRS.Controllers
{
    public class WorkshopsController : Controller
    {
        private readonly ApplicationDbContext _context;

        public WorkshopsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: Workshops
        public IActionResult Index()
        {
            return View();
        }

        [HttpGet]
        public async Task<IActionResult> Find(string? searchString)
        {
            var workshops = _context.Workshop.AsNoTracking();
            var normalizedSearch = searchString?.Trim();

            if (!string.IsNullOrEmpty(normalizedSearch))
            {
                workshops = workshops.Where(workshop =>
                    workshop.Name.Contains(normalizedSearch) ||
                    workshop.Location.Contains(normalizedSearch));

                HttpContext.Session.SetString("SearchString", normalizedSearch);
                Response.Cookies.Append("SearchString", normalizedSearch, new CookieOptions
                {
                    HttpOnly = true,
                    IsEssential = true,
                    SameSite = SameSiteMode.Lax,
                    Secure = Request.IsHttps,
                    Expires = DateTimeOffset.UtcNow.AddDays(30)
                });
            }

            var model = new WorkshopSearchViewModel
            {
                Workshops = await workshops.OrderBy(workshop => workshop.Name).ToListAsync(),
                SearchString = normalizedSearch,
                SessionSearchString = HttpContext.Session.GetString("SearchString"),
                CookieSearchString = !string.IsNullOrEmpty(normalizedSearch)
                    ? normalizedSearch
                    : Request.Cookies["SearchString"]
            };
            return View(model);
        }

        [HttpGet]
        public async Task<IActionResult> Quote(string? workshop, string? service)
        {
            var model = new QuoteRequestViewModel
            {
                WorkshopName = workshop ?? string.Empty,
                Service = service ?? string.Empty,
                WorkshopNames = await GetWorkshopNamesAsync()
            };
            return View(model);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Quote(QuoteRequestViewModel model)
        {
            if (!await WorkshopNameExistsAsync(model.WorkshopName))
            {
                ModelState.AddModelError(nameof(model.WorkshopName), "Choose a workshop from the list.");
            }

            model.WorkshopNames = await GetWorkshopNamesAsync();
            if (!ModelState.IsValid)
            {
                return View(model);
            }

            ViewData["SubmissionMessage"] =
                $"Quote preview prepared for {model.WorkshopName}. This demo does not send or save requests.";
            return View(model);
        }

        [HttpGet]
        public async Task<IActionResult> Appointment(string? workshop, string? service)
        {
            var model = new AppointmentRequestViewModel
            {
                WorkshopName = workshop ?? string.Empty,
                Service = service ?? string.Empty,
                WorkshopNames = await GetWorkshopNamesAsync()
            };
            return View(model);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Appointment(AppointmentRequestViewModel model)
        {
            if (!await WorkshopNameExistsAsync(model.WorkshopName))
            {
                ModelState.AddModelError(nameof(model.WorkshopName), "Choose a workshop from the list.");
            }

            if (model.PreferredDate is DateTime preferredDate)
            {
                var day = preferredDate.Date;
                if (day < DateTime.Today)
                {
                    ModelState.AddModelError(nameof(model.PreferredDate), "The date cannot be in the past.");
                }
                else if (day > DateTime.Today.AddDays(60))
                {
                    ModelState.AddModelError(nameof(model.PreferredDate), "Bookings are available up to 60 days ahead.");
                }

                if (day.DayOfWeek == DayOfWeek.Friday)
                {
                    ModelState.AddModelError(nameof(model.PreferredDate), "Workshops are closed on Fridays.");
                }
            }

            if (model.TimeSlot is int timeSlot &&
                (timeSlot == 12 || timeSlot < 8 || timeSlot > 16))
            {
                ModelState.AddModelError(nameof(model.TimeSlot), "Choose an available time slot.");
            }
            else if (model.TimeSlot is int selectedHour &&
                     model.PreferredDate?.Date == DateTime.Today &&
                     selectedHour <= DateTime.Now.Hour)
            {
                ModelState.AddModelError(nameof(model.TimeSlot), "Choose a time that has not passed.");
            }

            model.WorkshopNames = await GetWorkshopNamesAsync();
            if (!ModelState.IsValid)
            {
                return View(model);
            }

            ViewData["SubmissionMessage"] =
                $"Appointment preview prepared for {model.WorkshopName}. This demo does not send or save bookings.";
            return View(model);
        }

        // GET: Workshops/Details/5
        public async Task<IActionResult> Details(int? id)
        {
            if (id == null)
            {
                return NotFound();
            }

            var workshop = await _context.Workshop
                .FirstOrDefaultAsync(m => m.Id == id);
            if (workshop == null)
            {
                return NotFound();
            }

            return View(workshop);
        }

        // GET: Workshops/Create
        public IActionResult Create()
        {
            return View();
        }

        // POST: Workshops/Create
        // To protect from overposting attacks, enable the specific properties you want to bind to.
        // For more details, see http://go.microsoft.com/fwlink/?LinkId=317598.
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create([Bind("Id,Name,Location,Description,Phone")] Workshop workshop)
        {
            if (ModelState.IsValid)
            {
                _context.Add(workshop);
                await _context.SaveChangesAsync();
                TempData["FormMessage"] = "Workshop created.";
                return RedirectToAction(nameof(Find));
            }
            return View(workshop);
        }

        // GET: Workshops/Edit/5
        public async Task<IActionResult> Edit(int? id)
        {
            if (id == null)
            {
                return NotFound();
            }

            var workshop = await _context.Workshop.FindAsync(id);
            if (workshop == null)
            {
                return NotFound();
            }
            return View(workshop);
        }

        // POST: Workshops/Edit/5
        // To protect from overposting attacks, enable the specific properties you want to bind to.
        // For more details, see http://go.microsoft.com/fwlink/?LinkId=317598.
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(int id, [Bind("Id,Name,Location,Description,Phone")] Workshop workshop)
        {
            if (id != workshop.Id)
            {
                return NotFound();
            }

            if (ModelState.IsValid)
            {
                try
                {
                    _context.Update(workshop);
                    await _context.SaveChangesAsync();
                }
                catch (DbUpdateConcurrencyException)
                {
                    if (!WorkshopExists(workshop.Id))
                    {
                        return NotFound();
                    }
                    else
                    {
                        throw;
                    }
                }
                TempData["FormMessage"] = "Workshop updated.";
                return RedirectToAction(nameof(Find));
            }
            return View(workshop);
        }

        // GET: Workshops/Delete/5
        public async Task<IActionResult> Delete(int? id)
        {
            if (id == null)
            {
                return NotFound();
            }

            var workshop = await _context.Workshop
                .FirstOrDefaultAsync(m => m.Id == id);
            if (workshop == null)
            {
                return NotFound();
            }

            return View(workshop);
        }

        // POST: Workshops/Delete/5
        [HttpPost, ActionName("Delete")]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteConfirmed(int id)
        {
            var workshop = await _context.Workshop.FindAsync(id);
            if (workshop == null)
            {
                return NotFound();
            }

            _context.Workshop.Remove(workshop);
            await _context.SaveChangesAsync();
            TempData["FormMessage"] = "Workshop deleted.";
            return RedirectToAction(nameof(Find));
        }

        private Task<List<string>> GetWorkshopNamesAsync()
        {
            return _context.Workshop
                .AsNoTracking()
                .OrderBy(workshop => workshop.Name)
                .Select(workshop => workshop.Name)
                .ToListAsync();
        }

        private Task<bool> WorkshopNameExistsAsync(string workshopName)
        {
            return _context.Workshop.AnyAsync(workshop => workshop.Name == workshopName);
        }

        private bool WorkshopExists(int id)
        {
            return _context.Workshop.Any(e => e.Id == id);
        }
    }
}
