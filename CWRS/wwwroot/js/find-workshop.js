const workshops = [
  { name: "Al-Amal Auto Care", area: "Al-Rawdah", rating: 4.7, reviews: 182,
    services: { oil:{price:120,hours:0.5,parts:true}, brakes:{price:350,hours:2,parts:true}, tires:{price:90,hours:1,parts:true}, ac:{price:420,hours:3,parts:false}, battery:{price:300,hours:0.5,parts:true}, inspection:{price:80,hours:1,parts:true} } },
  { name: "Red Sea Garage", area: "Al-Safa", rating: 4.4, reviews: 96,
    services: { oil:{price:100,hours:1,parts:true}, brakes:{price:320,hours:3,parts:false}, tires:{price:110,hours:1.5,parts:true}, ac:{price:380,hours:4,parts:true}, battery:{price:280,hours:1,parts:true}, inspection:{price:70,hours:1.5,parts:true} } },
  { name: "Gulf Motors Service", area: "Al-Hamra", rating: 4.9, reviews: 240,
    services: { oil:{price:150,hours:0.5,parts:true}, brakes:{price:400,hours:2,parts:true}, tires:{price:100,hours:1,parts:true}, ac:{price:450,hours:2.5,parts:true}, battery:{price:330,hours:0.5,parts:true}, inspection:{price:95,hours:1,parts:true} } },
  { name: "Quick Fix Workshop", area: "Al-Salamah", rating: 4.1, reviews: 58,
    services: { oil:{price:90,hours:0.75,parts:true}, brakes:{price:290,hours:3,parts:true}, tires:{price:85,hours:1,parts:false}, ac:{price:350,hours:5,parts:false}, battery:{price:260,hours:1,parts:false}, inspection:{price:60,hours:2,parts:true} } },
  { name: "Al-Naeem Auto Center", area: "Al-Naeem", rating: 4.5, reviews: 131,
    services: { oil:{price:110,hours:1,parts:true}, brakes:{price:340,hours:2.5,parts:true}, tires:{price:95,hours:1.25,parts:true}, ac:{price:400,hours:3,parts:true}, battery:{price:290,hours:0.75,parts:true}, inspection:{price:75,hours:1.25,parts:true} } }
];

const selectedNames = new Set();
const els = {
  service: document.getElementById("service"),
  area: document.getElementById("area"),
  sort: document.getElementById("sort"),
  partsOnly: document.getElementById("partsOnly"),
  search: document.getElementById("search"),
  list: document.getElementById("list"),
  count: document.getElementById("count"),
  comparisonPanel: document.getElementById("comparisonPanel"),
  comparisonStatus: document.getElementById("comparisonStatus"),
  comparisonTable: document.getElementById("comparisonTable"),
  clearComparison: document.getElementById("clearComparison")
};

if (els.service) {
  const formatTime = hours => {
    if (hours < 1) return Math.round(hours * 60) + " min";
    const whole = Math.floor(hours);
    const minutes = Math.round((hours - whole) * 60);
    return whole + " h" + (minutes ? " " + minutes + " min" : "");
  };

  function updateComparison(serviceKey, serviceLabel) {
    const selected = workshops.filter(workshop => selectedNames.has(workshop.name));
    els.comparisonPanel.hidden = selected.length === 0;
    els.comparisonTable.innerHTML = "";
    if (!selected.length) return;

    els.comparisonStatus.textContent = selected.length === 1
      ? "1 of 2 workshops selected. Choose one more to compare."
      : "2 of 2 workshops selected.";

    const table = document.createElement("table");
    table.className = "comparison-table";
    const caption = document.createElement("caption");
    caption.textContent = serviceLabel;
    table.appendChild(caption);

    const head = document.createElement("thead");
    const headerRow = document.createElement("tr");
    const detailHeader = document.createElement("th");
    detailHeader.textContent = "Details";
    detailHeader.scope = "col";
    headerRow.appendChild(detailHeader);
    selected.forEach(workshop => {
      const header = document.createElement("th");
      header.textContent = workshop.name;
      header.scope = "col";
      headerRow.appendChild(header);
    });
    head.appendChild(headerRow);
    table.appendChild(head);

    const body = document.createElement("tbody");
    const rows = [
      ["Price", workshop => "SAR " + workshop.services[serviceKey].price],
      ["Repair time", workshop => formatTime(workshop.services[serviceKey].hours)],
      ["Rating", workshop => workshop.rating.toFixed(1) + " / 5 (" + workshop.reviews + " reviews)"],
      ["Parts", workshop => workshop.services[serviceKey].parts ? "Parts in stock" : "Parts must be ordered"]
    ];
    rows.forEach(([label, getValue]) => {
      const row = document.createElement("tr");
      const heading = document.createElement("th");
      heading.textContent = label;
      heading.scope = "row";
      row.appendChild(heading);
      selected.forEach(workshop => {
        const cell = document.createElement("td");
        cell.textContent = getValue(workshop);
        row.appendChild(cell);
      });
      body.appendChild(row);
    });
    table.appendChild(body);
    els.comparisonTable.appendChild(table);
  }

  function render() {
    const key = els.service.value;
    const serviceLabel = els.service.options[els.service.selectedIndex].text;
    const searchTerm = els.search.value.trim().toLowerCase();
    let items = workshops
      .map(workshop => ({ workshop, service: workshop.services[key] }))
      .filter(({ workshop }) => !searchTerm ||
        workshop.name.toLowerCase().includes(searchTerm) ||
        workshop.area.toLowerCase().includes(searchTerm))
      .filter(({ workshop }) => !els.area.value || workshop.area === els.area.value)
      .filter(({ service }) => !els.partsOnly.checked || service.parts);

    const sorters = {
      price: (a, b) => a.service.price - b.service.price,
      time: (a, b) => a.service.hours - b.service.hours,
      rating: (a, b) => b.workshop.rating - a.workshop.rating
    };
    items.sort(sorters[els.sort.value]);

    els.count.textContent = items.length + (items.length === 1 ? " workshop" : " workshops") + " for " + serviceLabel;
    updateComparison(key, serviceLabel);
    els.list.innerHTML = "";

    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "No workshops match these filters. Try another name, area or filter setting.";
      els.list.appendChild(empty);
      return;
    }

    items.forEach(({ workshop, service }) => {
      const selected = selectedNames.has(workshop.name);
      const card = document.createElement("article");
      card.className = "w-card" + (selected ? " selected" : "");
      card.innerHTML =
        '<div><h3>' + workshop.name + '</h3><p class="w-meta">' +
        workshop.area + " \u2022 Rated " + workshop.rating.toFixed(1) + " / 5 (" + workshop.reviews + " reviews)</p>" +
        '<ul class="w-stats"><li>Price: SAR ' + service.price + '</li>' +
        '<li>Takes about ' + formatTime(service.hours) + '</li>' +
        '<li class="' + (service.parts ? "ok" : "no") + '">' +
        (service.parts ? "Parts in stock" : "Parts must be ordered") + '</li></ul></div>' +
        '<div class="w-actions"><a class="btn" href="/Workshops/Quote?workshop=' +
        encodeURIComponent(workshop.name) + '&service=' + encodeURIComponent(key) + '">Request a Quote</a>' +
        '<button class="btn btn-light compare-toggle" type="button" aria-pressed="' + selected + '">' +
        (selected ? "Remove" : "Compare") + '</button></div>';

      const compareButton = card.querySelector(".compare-toggle");
      compareButton.disabled = selectedNames.size === 2 && !selected;
      compareButton.addEventListener("click", () => {
        selected ? selectedNames.delete(workshop.name) : selectedNames.add(workshop.name);
        render();
      });
      els.list.appendChild(card);
    });
  }

  ["service", "area", "sort", "partsOnly"].forEach(id =>
    els[id].addEventListener("change", render));
  els.search.addEventListener("input", render);
  els.clearComparison.addEventListener("click", () => {
    selectedNames.clear();
    render();
  });
  render();
}
