const serviceNames = {
  oil:"Oil change", brakes:"Brake service", tires:"Tire replacement",
  ac:"A/C repair", battery:"Battery replacement", inspection:"General inspection"
};
const serviceHours = { oil:0.5, brakes:2, tires:1, ac:3, battery:0.5, inspection:1 };
const slotHours = [8,9,10,11,13,14,15,16];
const form = document.getElementById("appointmentForm");
const service = document.getElementById("service");
const workshop = document.getElementById("workshop");
const dateInput = document.getElementById("date");
const time = document.getElementById("time");
const summary = document.getElementById("summary");

function formatHour(hour) {
  return (hour > 12 ? hour - 12 : hour) + ":00 " + (hour >= 12 ? "PM" : "AM");
}
function isFriday(date) {
  return new Date(date + "T00:00:00").getDay() === 5;
}
function setLimits() {
  const today = new Date();
  const max = new Date();
  max.setDate(today.getDate() + 60);
  dateInput.min = today.toISOString().slice(0, 10);
  dateInput.max = max.toISOString().slice(0, 10);
}
function updateDuration() {
  document.getElementById("durationHint").textContent =
    service.value ? "Estimated duration: " + (serviceHours[service.value] * 60) + " min" : "";
}
function updateSlots() {
  time.innerHTML = '<option value="">Choose a time</option>';
  if (!workshop.value || !dateInput.value) {
    time.disabled = true;
    document.getElementById("slotHint").textContent = "Select a workshop and a date to see available times.";
  } else if (isFriday(dateInput.value)) {
    time.disabled = true;
    document.getElementById("slotHint").textContent = "Workshops are closed on Fridays.";
  } else {
    time.disabled = false;
    slotHours.forEach(hour => time.appendChild(new Option(formatHour(hour), String(hour))));
    document.getElementById("slotHint").textContent = "Available time slots.";
  }
}

setLimits();
const params = new URLSearchParams(location.search);
if (params.get("workshop")) workshop.value = params.get("workshop");
if (params.get("service")) service.value = params.get("service");
updateDuration();
service.addEventListener("change", updateDuration);
workshop.addEventListener("change", updateSlots);
dateInput.addEventListener("change", updateSlots);

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const valid = [
    validateName(document.getElementById("name")),
    validatePhone(document.getElementById("phone")),
    validateRequired(document.getElementById("make"), "Car make"),
    validateRequired(document.getElementById("model"), "Model"),
    validateYear(document.getElementById("year")),
    validateSelect(service, "a service"),
    validateSelect(workshop, "a workshop"),
    validateRequired(dateInput, "A preferred date"),
    validateSelect(time, "an available time")
  ];
  if (valid.includes(false)) {
    summary.classList.remove("show");
    document.querySelector(".input-error")?.focus();
    return;
  }
  summary.innerHTML = "<strong>Appointment preview</strong><ul>" +
    "<li>Workshop: " + workshop.value + "</li>" +
    "<li>Service: " + serviceNames[service.value] + "</li>" +
    "<li>Date: " + dateInput.value + " at " + formatHour(Number(time.value)) + "</li>" +
    "<li>Vehicle: " + document.getElementById("make").value + " " + document.getElementById("model").value + "</li>" +
    "</ul><p>This is only a preview; no appointment was sent or saved.</p>";
  summary.classList.add("show");
});
