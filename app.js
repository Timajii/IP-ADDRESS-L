class TrackerApp {
  #map;
  #marker;
  #apiKey = "at_rgmRKDUopr8aZmdljEcA3GkXDD3JB";

  constructor() {
    this.cacheDOM();
    this.bindEvents();
    this.initMap();
    this.fetchIP(); // auto load user IP
  }

  cacheDOM() {
    this.input = document.getElementById("searchInput");
    this.btn = document.getElementById("searchBtn");
    this.toggle = document.getElementById("themeToggle");

    this.error = document.getElementById("errorMsg");

    this.ip = document.getElementById("ip");
    this.location = document.getElementById("location");
    this.timezone = document.getElementById("timezone");
    this.isp = document.getElementById("isp");
  }

  bindEvents() {
    this.btn.onclick = () => this.fetchIP(this.input.value);
    this.toggle.onclick = () => this.toggleTheme();

    this.input.addEventListener("keydown", e => {
      if (e.key === "Enter") this.fetchIP(this.input.value);
    });
  }

  // ==========================
  // THEME
  // ==========================
  toggleTheme() {
    document.body.classList.toggle("dark");
  }

  // ==========================
  // MAP INIT
  // ==========================
  initMap() {
    this.#map = L.map("map").setView([0, 0], 2);

    L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    ).addTo(this.#map);
  }

  // ==========================
  // FETCH DATA
  // ==========================
  async fetchIP(query = "") {
    try {
      this.hideError();

      const url = `https://geo.ipify.org/api/v1?apiKey=${this.#apiKey}&${
        query ? (this.isDomain(query) ? "domain" : "ip") + "=" + query : ""
      }`;

      const res = await fetch(url);

      if (!res.ok) throw new Error("Network error");

      const data = await res.json();

      this.updateUI(data);
      this.updateMap(data);

    } catch {
      this.showError("Invalid IP / Domain or API issue.");
    }
  }

  // ==========================
  // HELPERS
  // ==========================
  isDomain(str) {
    return /[a-zA-Z]/.test(str);
  }

  updateUI(d) {
    this.ip.textContent = d.ip;
    this.location.textContent =
      `${d.location.city}, ${d.location.country}`;
    this.timezone.textContent = `UTC ${d.location.timezone}`;
    this.isp.textContent = d.isp;
  }

  updateMap(d) {
    const { lat, lng } = d.location;

    this.#map.setView([lat, lng], 13);

    const icon = L.icon({
      iconUrl:
        "https://cdn-icons-png.flaticon.com/512/684/684908.png",
      iconSize: [38, 38]
    });

    if (this.#marker) this.#map.removeLayer(this.#marker);

    this.#marker = L.marker([lat, lng], { icon }).addTo(this.#map);

    // animated popup
    this.#marker
      .bindPopup(`<b>${d.ip}</b><br>${d.isp}`)
      .openPopup();
  }

  showError(msg) {
    this.error.textContent = msg;
    this.error.classList.remove("hidden");
  }

  hideError() {
    this.error.classList.add("hidden");
  }
}


// ==========================
// START APP
// ==========================
new TrackerApp();