const THEME_LABEL = "Énergies";

const oeuvres = [
  {
    titre: "Découverte potentielle photovoltaïque",
    auteur: "Michael Grätzel",
    annee: "2009",
    domaine: "Énergie solaire",
    epoque: "Archive historique",
    img: "../static/img/energies/photovoltaique.svg",
    desc: "Développement et amélioration de nouvelles technologies photovoltaïques permettant de transformer la lumière du Soleil en électricité. Ces recherches ouvrent la voie à des panneaux solaires plus efficaces, moins coûteux et plus respectueux de l'environnement."
  },
  {
    titre: "Apparition des LED bleues",
    auteur: "Isamu Akasaki, Hiroshi Amano et Shuji Nakamura",
    annee: "2014",
    domaine: "Efficacité lumineuse",
    epoque: "Archive historique",
    img: "../static/img/energies/led_bleues.svg",
    desc: "Invention des LED bleues, qui permettent de créer des lumières blanches économes en énergie en les associant à des LED rouges et vertes ou à un revêtement fluorescent. Cette découverte a révolutionné l'éclairage moderne en réduisant la consommation électrique et en prolongeant la durée de vie des ampoules."
  },
  {
    titre: "Batterie Powerwall",
    auteur: "Tesla",
    annee: "2015",
    domaine: "Stockage domestique",
    epoque: "Archive historique",
    img: "../static/img/energies/powerwall.svg",
    desc: "Batterie domestique rechargeable conçue pour stocker l'électricité produite par des panneaux solaires ou provenant du réseau électrique. Elle permet d'alimenter une maison en énergie, même lorsque le soleil ne brille pas ou en cas de coupure de courant."
  },
  {
    titre: "Voiture à kryptonite",
    auteur: "Toyota",
    annee: "2039",
    domaine: "Propulsion propre",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/energies/voiture_kryptonite.svg",
    desc: "Développement d'une nouvelle forme d'énergie propre, presque inépuisable, permettant d'alimenter les voitures sans utiliser de carburants fossiles. Cette technologie pourrait révolutionner les transports en réduisant fortement la pollution et la dépendance aux énergies traditionnelles."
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
