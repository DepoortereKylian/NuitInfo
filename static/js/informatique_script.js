const THEME_LABEL = "Informatique";

const oeuvres = [
  {
    titre: "Apparition du Bitcoin",
    auteur: "Satoshi Nakamoto",
    annee: "2009",
    domaine: "Cryptographie · Blockchain",
    epoque: "Archive historique",
    img: "../static/img/informatique/bitcoin.svg",
    desc: "Création de la première cryptomonnaie décentralisée, permettant d'effectuer des paiements et des transactions sur Internet sans passer par une banque ou un organisme central. Elle repose sur une technologie appelée blockchain, qui sécurise et enregistre les échanges numériques."
  },
  {
    titre: "Un robot gagne au jeu de Go contre le champion du monde",
    auteur: "DeepMind",
    annee: "2016",
    domaine: "Intelligence artificielle",
    epoque: "Archive historique",
    img: "../static/img/informatique/alphago.svg",
    desc: "Création d'AlphaGo, une intelligence artificielle capable de battre le champion du monde de Go, Lee Sedol. Cette victoire marque une grande avancée dans le domaine de l'intelligence artificielle, car le jeu de Go est extrêmement complexe et nécessite de grandes capacités de réflexion et de stratégie."
  },
  {
    titre: "Apparition de ChatGPT",
    auteur: "OpenAI",
    annee: "2022",
    domaine: "IA générative",
    epoque: "Archive historique",
    img: "../static/img/informatique/chatgpt.svg",
    desc: "Lancement d'un agent conversationnel utilisant l'intelligence artificielle pour comprendre les questions des utilisateurs et générer des réponses, des textes, des explications ou encore du code. Cette innovation rend l'intelligence artificielle accessible au grand public et transforme de nombreux domaines comme l'éducation, le travail et la recherche."
  },
  {
    titre: "Nouveau langage de programmation ultra-optimisé",
    auteur: "Google",
    annee: "2035",
    domaine: "Génie logiciel",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/informatique/langage_google.svg",
    desc: "Création d'un nouveau langage de programmation conçu pour offrir des performances extrêmement élevées, réduire la consommation de mémoire et d'énergie et faciliter le développement de logiciels complexes. Il permettrait de créer des applications, des intelligences artificielles et des systèmes informatiques plus rapides et plus efficaces."
  },
  {
    titre: "Paiement par biométrie",
    auteur: "Apple",
    annee: "2036",
    domaine: "Sécurité · Biométrie",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/informatique/biometrie.svg",
    desc: "Développement d'un système de paiement permettant de régler ses achats grâce à des caractéristiques biologiques uniques, comme les empreintes digitales, la reconnaissance faciale ou l'iris. Cette technologie permettrait de remplacer les cartes bancaires et les codes PIN par une identification biométrique rapide et sécurisée."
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
