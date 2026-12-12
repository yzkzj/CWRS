using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace CWRS.Models;

public class AppointmentRequestViewModel
{
    [Required]
    [StringLength(100, MinimumLength = 3)]
    [Display(Name = "Full name")]
    public string Name { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^[0-9+\s\-]{9,15}$", ErrorMessage = "Enter a valid phone number.")]
    [Display(Name = "Phone number")]
    public string Phone { get; set; } = string.Empty;

    [Required]
    [StringLength(80)]
    [Display(Name = "Car make")]
    public string Make { get; set; } = string.Empty;

    [Required]
    [StringLength(80)]
    [Display(Name = "Model")]
    public string CarModel { get; set; } = string.Empty;

    [Required]
    [Range(1990, 2027)]
    public int? Year { get; set; }

    [Required]
    [RegularExpression("^(oil|brakes|tires|ac|battery|inspection)$")]
    [Display(Name = "Service needed")]
    public string Service { get; set; } = string.Empty;

    [Required]
    [Display(Name = "Workshop")]
    public string WorkshopName { get; set; } = string.Empty;

    [Required]
    [DataType(DataType.Date)]
    [Display(Name = "Preferred date")]
    public DateTime? PreferredDate { get; set; }

    [Required]
    [Display(Name = "Time slot")]
    public int? TimeSlot { get; set; }

    [StringLength(1000)]
    [Display(Name = "Notes (optional)")]
    public string? Details { get; set; }

    [BindNever]
    public IReadOnlyList<string> WorkshopNames { get; set; } = Array.Empty<string>();
}
