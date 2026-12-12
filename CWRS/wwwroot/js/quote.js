const params = new URLSearchParams(location.search);
const service = document.getElementById("service");
const workshop = document.getElementById("workshop");
if (params.get("workshop")) workshop.value = params.get("workshop");
if (params.get("service")) service.value = params.get("service");

document.getElementById("quoteForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const notice = document.getElementById("notice");
  const valid = [
    validateName(document.getElementById("name")),
    validatePhone(document.getElementById("phone")),
    validateRequired(document.getElementById("make"), "Car make"),
    validateRequired(document.getElementById("model"), "Model"),
    validateYear(document.getElementById("year")),
    validateSelect(service, "a service"),
    validateSelect(workshop, "a workshop")
  ];
  if (valid.includes(false)) {
    notice.classList.remove("show");
    document.querySelector(".input-error")?.focus();
    return;
  }
  notice.textContent = "Thank you, " + document.getElementById("name").value.trim() +
    ". This is only a preview; no request was sent or saved.";
  notice.classList.add("show");
});
