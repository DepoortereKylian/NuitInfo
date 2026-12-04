const THEME_LABEL = "Mécanique & Physique";

const oeuvres = [
  {
    titre: "Accélérateur de particules",
    auteur: "CERN",
    annee: "2009",
    domaine: "Physique des particules",
    epoque: "Archive historique",
    img: "../static/img/mecanique_physique/lhc.svg",
    desc: "Utilisation d'une machine scientifique permettant d'accélérer des particules à des vitesses proches de celle de la lumière afin de provoquer des collisions et d'étudier la matière, les origines de l'Univers et les lois fondamentales de la physique. Le Grand collisionneur de hadrons (LHC) du CERN a été remis en fonctionnement en 2009."
  },
  {
    titre: "Tesla Roadster",
    auteur: "Tesla",
    annee: "2026",
    domaine: "Ingénierie automobile",
    epoque: "Archive historique",
    img: "../static/img/mecanique_physique/tesla_roadster.svg",
    desc: "Voiture sportive entièrement électrique conçue pour offrir des performances exceptionnelles, une accélération très rapide et une grande autonomie. La nouvelle génération du Roadster vise à repousser les limites des voitures électriques grâce à des technologies avancées et un design aérodynamique."
  },
  {
    titre: "TERAFAB",
    auteur: "Elon Musk",
    annee: "2035",
    domaine: "Microélectronique · Industrie",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/mecanique_physique/terafab.svg",
    desc: "Projet de construction d'une immense usine spécialisée dans la fabrication de semi-conducteurs et de puces électroniques ultra-puissantes destinées à l'intelligence artificielle, aux voitures autonomes, aux robots humanoïdes et aux centres de données spatiaux. L'objectif est de produire une quantité gigantesque de puissance de calcul pour répondre aux besoins futurs de l'intelligence artificielle."
  },
  {
    titre: "Dépassement des 600 km/h par une voiture électrique assistée par IA",
    auteur: "BYD",
    annee: "2040",
    domaine: "Aérodynamique · Propulsion",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/mecanique_physique/byd_600.svg",
    desc: "Développement d'une voiture électrique ultra-performante capable de dépasser les 600 km/h grâce à des moteurs électriques de nouvelle génération et à une intelligence artificielle optimisant en permanence la puissance, l'aérodynamisme et la stabilité du véhicule. Cette innovation représenterait une avancée majeure dans le domaine des transports électriques."
  }
];

const rotonde = document.querySelector(".rotonde");
const crans = document.querySelectorAll(".cran");
const indicateurPosition = document.querySelector("#indicateur-position");
const angleMax = ((oeuvres.length - 1) / oeuvres.length) * 360;

let indexActuel = 0;

function updateRotonde() {
  if (!rotonde) return;

  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
  const angle = ratio * angleMax;

  rotonde.style.setProperty("--angle", `${angle}deg`);

  const indexCourant = Math.round(ratio * (oeuvres.length - 1));
  indexActuel = indexCourant;

  if (indicateurPosition) {
    const numero = String(indexCourant + 1).padStart(2, "0");
    const total = String(oeuvres.length).padStart(2, "0");
    indicateurPosition.textContent = `${numero} / ${total}`;
  }
}

window.addEventListener("scroll", updateRotonde, { passive: true });
window.addEventListener("resize", updateRotonde);
updateRotonde();

const modale = document.querySelector("#fiche-oeuvre");
const ficheNumero = document.querySelector("#fiche-numero");
const ficheImg = document.querySelector("#fiche-img");
const ficheTitre = document.querySelector("#fiche-titre");
const ficheAuteur = document.querySelector("#fiche-auteur");
const ficheAnnee = document.querySelector("#fiche-annee");
const ficheDomaine = document.querySelector("#fiche-domaine");
const ficheEpoque = document.querySelector("#fiche-epoque");
const ficheDesc = document.querySelector("#fiche-desc");
const btnFermer = document.querySelector("#fermer");
const btnPrev = document.querySelector("#btn-prev");
const btnNext = document.querySelector("#btn-next");
const tableaux = document.querySelectorAll(".tableau");

function scrollVersOeuvre(index) {
  const cible = crans[index];
  const top = cible ? cible.offsetTop : index * window.innerHeight;
  window.scrollTo({ top, behavior: "smooth" });
}

function afficherOeuvre(index) {
  const oeuvre = oeuvres[index];
  if (!oeuvre || !modale) return;

  const numero = String(index + 1).padStart(2, "0");
  const total = String(oeuvres.length).padStart(2, "0");

  ficheNumero.textContent = `${THEME_LABEL} · ${numero} / ${total}`;
  ficheImg.src = oeuvre.img;
  ficheImg.alt = oeuvre.titre;
  ficheTitre.textContent = oeuvre.titre;
  ficheAuteur.textContent = oeuvre.auteur;
  ficheAnnee.textContent = oeuvre.annee;
  ficheDomaine.textContent = oeuvre.domaine;
  ficheEpoque.textContent = oeuvre.epoque;
  ficheDesc.textContent = oeuvre.desc;

  indexActuel = index;

  if (!modale.open) {
    modale.showModal();
  }
}

tableaux.forEach((tableau, index) => {
  tableau.addEventListener("click", () => {
    scrollVersOeuvre(index);
    afficherOeuvre(index);
  });
});

btnPrev?.addEventListener("click", () => {
  const precedent = (indexActuel - 1 + oeuvres.length) % oeuvres.length;
  afficherOeuvre(precedent);
  scrollVersOeuvre(precedent);
});

btnNext?.addEventListener("click", () => {
  const suivant = (indexActuel + 1) % oeuvres.length;
  afficherOeuvre(suivant);
  scrollVersOeuvre(suivant);
});

btnFermer?.addEventListener("click", () => {
  modale.close();
});

modale?.addEventListener("click", (event) => {
  if (event.target !== modale) return;

  const rect = modale.getBoundingClientRect();
  const clicExterieur =
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom;

  if (clicExterieur) {
    modale.close();
  }
});

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") {
    event.preventDefault();
    const suivant = (indexActuel + 1) % oeuvres.length;
    scrollVersOeuvre(suivant);
    if (modale?.open) {
      afficherOeuvre(suivant);
    }
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    const precedent = (indexActuel - 1 + oeuvres.length) % oeuvres.length;
    scrollVersOeuvre(precedent);
    if (modale?.open) {
      afficherOeuvre(precedent);
    }
  }
});
