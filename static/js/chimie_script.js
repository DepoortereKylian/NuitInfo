const THEME_LABEL = "Chimie";

const oeuvres = [
  {
    titre: "CRISPR-Cas9",
    auteur: "Emmanuelle Charpentier et Jennifer Doudna",
    annee: "2012",
    domaine: "Biotechnologie · Génétique",
    epoque: "Archive historique",
    img: "../static/img/chimie/crispr.svg",
    desc: "Un outil d'édition du génome qui agit comme des « ciseaux moléculaires » pour couper et modifier l'ADN à un endroit précis."
  },
  {
    titre: "Vaccin ARN",
    auteur: "BioNTech et Moderna",
    annee: "2020",
    domaine: "Immunologie · Biochimie",
    epoque: "Archive historique",
    img: "../static/img/chimie/vaccin_arn.svg",
    desc: "Utilise une molécule d'ARN qui sert de mode d'emploi temporaire pour apprendre au système immunitaire à reconnaître et combattre une maladie."
  },
  {
    titre: "Capture de CO2 dans l'air",
    auteur: "Direct Air Capture",
    annee: "2021",
    domaine: "Chimie atmosphérique",
    epoque: "Archive historique",
    img: "../static/img/chimie/capture_co2.svg",
    desc: "Consiste à extraire le dioxyde de carbone directement de l'atmosphère pour le stocker sous terre ou le valoriser."
  },
  {
    titre: "Possibilité de cloner des êtres humains",
    auteur: "Ian Wilmut",
    annee: "2030",
    domaine: "Biologie cellulaire",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/chimie/clonage_humain.svg",
    desc: "Consiste à obtenir un être vivant génétiquement identique à l'être humain d'origine, soit naturellement, soit par une intervention technique."
  },
  {
    titre: "Réapparition des espèces disparues à l'aide du clonage",
    auteur: "George Church",
    annee: "2031",
    domaine: "Dé-extinction · Génétique",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/chimie/especes_disparues.svg",
    desc: "Consiste à utiliser les techniques de clonage et de modification génétique pour tenter de faire revivre des espèces disparues, comme le mammouth laineux, à partir de leur ADN conservé."
  },
  {
    titre: "Mutation possible sur des êtres humains",
    auteur: "Jennifer Doudna",
    annee: "2040",
    domaine: "Édition du génome",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/chimie/mutation_humaine.svg",
    desc: "Consiste à modifier l'ADN humain grâce à des techniques comme CRISPR-Cas9 afin de provoquer, corriger ou empêcher certaines mutations génétiques pouvant influencer les caractéristiques physiques ou biologiques d'un individu."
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
