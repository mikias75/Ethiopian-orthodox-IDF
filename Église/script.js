document.addEventListener('DOMContentLoaded', function () {

  // --- Formulaire d'adhésion ---
  const form = document.getElementById('adhesion-form');
  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      alert('Merci ! Votre demande d\'adhésion sera transmise à la communauté. (À connecter à un vrai formulaire plus tard.)');
      form.reset();
    });
  }

  // --- Navigation : défilement fluide (fallback) ---
  document.querySelectorAll('.section-nav a').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // --- Navigation : surligner le lien de la section visible ---
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.section-nav a');

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        navLinks.forEach(function (link) {
          link.classList.toggle(
            'active',
            link.getAttribute('href') === '#' + entry.target.id
          );
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(function (section) { observer.observe(section); });



  // --- Révéler la nav après avoir dépassé le hero ---
  const hero = document.querySelector('.hero');
  const nav = document.getElementById('section-nav');

  function toggleNav() {
    if (!hero || !nav) return;
    const heroBottom = hero.getBoundingClientRect().bottom;
    // La nav apparaît quand le bas du hero est passé au-dessus du viewport
    nav.classList.toggle('visible', heroBottom <= 0);
  }

  window.addEventListener('scroll', toggleNav, { passive: true });
  window.addEventListener('resize', toggleNav);
  toggleNav(); // état initial

// ===== CURSEUR DE NAVIGATION DE LA FRISE =====
(function () {
  const scroll = document.querySelector(".next-events-scroll");
  const slider = document.getElementById("eventsSlider");
  if (!scroll || !slider) return;

  // Mettre à jour le curseur quand on fait défiler la frise
  scroll.addEventListener("scroll", function () {
    const maxScroll = scroll.scrollWidth - scroll.clientWidth;
    if (maxScroll <= 0) {
      slider.value = 0;
      return;
    }
    slider.value = (scroll.scrollLeft / maxScroll) * 100;
  }, { passive: true });

  // Faire défiler la frise quand on bouge le curseur
  slider.addEventListener("input", function () {
    const maxScroll = scroll.scrollWidth - scroll.clientWidth;
    scroll.scrollLeft = (slider.value / 100) * maxScroll;
  });

  // Initialiser au chargement
  const maxScroll = scroll.scrollWidth - scroll.clientWidth;
  slider.disabled = maxScroll <= 0;
})();

// ===== CALENDRIER LITURGIQUE ÉTHIOPIEN =====
(function () {
  // --- Fêtes majeures ---
  const majorFeasts = {
    // 2026
    "2026-04-05": "Dimanche des Rameaux (Hosaena)",
    "2026-04-10": "Vendredi Saint (Seklet)",
    "2026-04-12": "Pâques (Tinsa'e / Fasika)",
    "2026-05-21": "Ascension",
    "2026-05-31": "Pentecôte",
    "2026-09-11": "Nouvel An éthiopien (Enkutatash)",
    "2026-09-27": "Meskel (Fête de la Croix)",
    // 2027
    "2027-01-07": "Noël éthiopien (Genna)",
    "2027-01-19": "Épiphanie (Timket)",
    "2027-04-30": "Vendredi Saint (Seklet)",
    "2027-05-02": "Pâques (Fasika)",
    "2027-09-12": "Nouvel An éthiopien 2020",
    "2027-09-28": "Meskel"
  };

  // --- Fêtes secondaires ---
  const minorFeasts = {
    // 2026
    "2026-01-14": "Circoncision du Seigneur",
    "2026-01-16": "Noces de Cana",
    "2026-02-05": "Multiplication des pains",
    "2026-02-15": "Présentation de Jésus au Temple",
    "2026-06-01": "Entrée du Christ en Égypte",
    // 2027
    "2027-02-19": "Jour des Martyrs éthiopiens",
    "2027-03-02": "Victoire d'Adwa",
    "2027-05-05": "Victoire des Patriotes",
    "2027-12-09": "Jour de l'Unité nationale"
  };

  // --- Périodes de jeûne ---
  const fastPeriods = [
    // 2026
    { start: "2026-02-16", end: "2026-04-11", name: "Abiy Tsom (Grand Carême)", type: "major" },
    { start: "2026-11-24", end: "2027-01-06", name: "Tsome Nebiyat (Jeûne des Prophètes)", type: "major" },
    // 2027
    { start: "2027-01-18", end: "2027-01-18", name: "Tsome Gahad (Veille de Timket)", type: "major" },
    { start: "2027-02-22", end: "2027-02-24", name: "Tsome Nenewe (Jeûne de Ninive)", type: "major" },
    { start: "2027-03-08", end: "2027-05-01", name: "Abiy Tsom (Grand Carême)", type: "major" },
    { start: "2027-06-21", end: "2027-07-11", name: "Tsome Hawaryat (Jeûne des Apôtres)", type: "major" },
    { start: "2027-08-07", end: "2027-08-21", name: "Tsome Filseta (Jeûne de l'Assomption)", type: "major" }
  ];

  // --- Périodes sans jeûne hebdomadaire (50 jours après Pâques) ---
  const noWeeklyFastPeriods = [
    { start: "2026-04-12", end: "2026-05-31" }, // Pâques → Pentecôte 2026
    { start: "2027-05-02", end: "2027-06-20" }  // Pâques → Pentecôte 2027
  ];

  // --- Plage de données disponibles ---
  const dataRange = { start: "2026-01-01", end: "2027-12-31" };

  const grid = document.getElementById("calGrid");
  const label = document.getElementById("monthLabel");
  const detail = document.getElementById("calEventDetail");
  const detailDate = document.getElementById("calEventDate");
  const detailName = document.getElementById("calEventName");
  const detailType = document.getElementById("calEventType");
  const noData = document.getElementById("calNoData");
  if (!grid || !label) return;

  let viewDate = new Date(2026, 0, 1); // Janvier 2026 par défaut
  let selectedDay = null;

  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  function dateToKey(d) {
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function isInFastPeriod(date) {
    const key = dateToKey(date);
    for (const period of fastPeriods) {
      if (key >= period.start && key <= period.end) return period;
    }
    return null;
  }

  function isWeeklyFast(date) {
    const day = date.getDay();
    if (day !== 3 && day !== 5) return false; // mercredi=3, vendredi=5
    const key = dateToKey(date);
    for (const period of noWeeklyFastPeriods) {
      if (key >= period.start && key <= period.end) return false;
    }
    return true;
  }

  function isInDataRange(year, month) {
    const monthKey = year + "-" + pad(month + 1);
    const rangeStart = dataRange.start.substring(0, 7);
    const rangeEnd = dataRange.end.substring(0, 7);
    return monthKey >= rangeStart && monthKey <= rangeEnd;
  }

  function render() {
    grid.innerHTML = "";
    detail.hidden = true;
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    const monthNames = ["Janvier","Février","Mars","Avril","Mai","Juin",
                        "Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
    label.textContent = monthNames[month] + " " + year;

    // Vérifier si le mois est dans la plage de données
    if (!isInDataRange(year, month)) {
      grid.hidden = true;
      noData.hidden = false;
      return;
    }
    grid.hidden = false;
    noData.hidden = true;

    const firstDay = new Date(year, month, 1);
    let startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    for (let i = 0; i < startOffset; i++) {
      const empty = document.createElement("div");
      empty.className = "cal-day empty";
      grid.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const cell = document.createElement("div");
      cell.className = "cal-day";
      cell.textContent = d;

      const currentDate = new Date(year, month, d);
      const key = dateToKey(currentDate);

      let eventName = null;
      let eventType = null;

      if (majorFeasts[key]) {
        cell.classList.add("feast-major");
        eventName = majorFeasts[key];
        eventType = "feast";
      } else if (minorFeasts[key]) {
        cell.classList.add("feast-minor");
        eventName = minorFeasts[key];
        eventType = "feast";
      } else {
        const fast = isInFastPeriod(currentDate);
        if (fast) {
          cell.classList.add("fast-major");
          eventName = fast.name;
          eventType = "fast";
        } else if (isWeeklyFast(currentDate)) {
          cell.classList.add("fast-weekly");
          eventName = "Jeûne hebdomadaire (mercredi/vendredi)";
          eventType = "fast";
        }
      }

      if (eventName) {
        cell.addEventListener("click", function () {
          if (selectedDay) selectedDay.classList.remove("selected");
          cell.classList.add("selected");
          selectedDay = cell;
          detailDate.textContent = d + " " + monthNames[month] + " " + year;
          detailName.textContent = eventName;
          detailType.textContent = eventType === "fast" ? "Jeûne" : "Fête";
          detailType.className = "event-type-badge " + eventType;
          detail.hidden = false;
        });
      }

      if (year === today.getFullYear() && month === today.getMonth() && d === today.getDate()) {
        cell.classList.add("today");
      }

      grid.appendChild(cell);
    }
  }

  document.getElementById("prevMonth").addEventListener("click", function () {
    viewDate.setMonth(viewDate.getMonth() - 1);
    selectedDay = null;
    render();
  });

  document.getElementById("nextMonth").addEventListener("click", function () {
    viewDate.setMonth(viewDate.getMonth() + 1);
    selectedDay = null;
    render();
  });

  render();
})();

});