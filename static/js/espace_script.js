const THEME_LABEL = "Espace";

const oeuvres = [
  {
    titre: "Télescope Kepler",
    auteur: "NASA",
    annee: "2009",
    domaine: "Observation · Exoplanètes",
    epoque: "Archive historique",
    img: "../static/img/espace/kepler.svg",
    desc: "Télescope spatial lancé par la NASA afin de rechercher et de découvrir des exoplanètes, c'est-à-dire des planètes situées en dehors de notre système solaire, notamment celles qui pourraient présenter des conditions favorables à la vie."
  },
  {
    titre: "Premier Rover sur Mars",
    auteur: "NASA",
    annee: "2012",
    domaine: "Exploration planétaire",
    epoque: "Archive historique",
    img: "../static/img/espace/rover_mars.svg",
    desc: "Le premier rover à se déplacer sur Mars est Sojourner. Il a été envoyé par la NASA afin d'explorer la surface de la planète, d'analyser les roches et le sol et de transmettre des informations et des images vers la Terre."
  },
  {
    titre: "James Webb",
    auteur: "NASA",
    annee: "2021",
    domaine: "Astrophysique infrarouge",
    epoque: "Archive historique",
    img: "../static/img/espace/james_webb.svg",
    desc: "Télescope spatial conçu pour observer l'Univers lointain, étudier la formation des premières galaxies, analyser les étoiles et les planètes et rechercher des conditions favorables à la vie. Il permet d'observer l'espace avec une précision exceptionnelle grâce à ses instruments infrarouges."
  },
  {
    titre: "Exploitation minière spatiale",
    auteur: "Planetary Resources",
    annee: "2032",
    domaine: "Ressources orbitales",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/espace/minage_spatial.svg",
    desc: "Consiste à exploiter les ressources naturelles présentes dans l'espace, notamment sur les astéroïdes et la Lune, afin d'extraire des métaux précieux, de l'eau et d'autres matériaux pouvant être utilisés pour les futures missions spatiales et la construction de bases spatiales."
  },
  {
    titre: "Première colonie lunaire",
    auteur: "NASA",
    annee: "2037",
    domaine: "Habitat extraterrestre",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/espace/colonie_lunaire.svg",
    desc: "Consiste à installer une base humaine permanente sur la Lune afin de permettre aux astronautes d'y vivre, de travailler et de mener des recherches scientifiques. Cette colonie pourrait servir de point de départ pour de futures missions vers Mars et permettre l'exploitation des ressources lunaires."
  },
  {
    titre: "Moteur à distorsion",
    auteur: "Miguel Alcubierre",
    annee: "2045",
    domaine: "Propulsion relativiste",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/espace/moteur_distorsion.svg",
    desc: "Concept théorique de propulsion spatiale qui permettrait à un vaisseau de parcourir de très grandes distances dans l'espace en déformant l'espace-temps autour de lui, sans dépasser localement la vitesse de la lumière. Cette technologie reste hypothétique et n'existe pas encore."
  },
  {
    titre: "Première Grande guerre extra-planétaire",
    auteur: "N/A",
    annee: "2046",
    domaine: "Géopolitique orbitale",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/espace/guerre_spatiale.svg",
    desc: "Conflit militaire opposant plusieurs puissances humaines dans l'espace et sur différentes colonies spatiales. Cette guerre aurait été provoquée par des rivalités liées au contrôle des ressources extraterrestres, des territoires lunaires et des bases martiennes."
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
