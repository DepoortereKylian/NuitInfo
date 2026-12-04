const oeuvres = [
  {
    titre: "Titre de l'œuvre 1",
    artiste: "Artiste 1",
    annee: "2024",
    technique: "Huile sur toile",
    dim: "120 × 90 cm",
    img: "images/oeuvre-1.jpg",
    desc: "Description de l'œuvre 1."
  },
  {
    titre: "Titre de l'œuvre 2",
    artiste: "Artiste 2",
    annee: "2023",
    technique: "Acrylique sur bois",
    dim: "100 × 80 cm",
    img: "images/oeuvre-1.jpg",
    desc: "Description de l'œuvre 2."
  },
  {
    titre: "Titre de l'œuvre 3",
    artiste: "Artiste 3",
    annee: "2022",
    technique: "Technique mixte",
    dim: "140 × 100 cm",
    img: "images/oeuvre-1.jpg",
    desc: "Description de l'œuvre 3."
  },
  {
    titre: "Titre de l'œuvre 4",
    artiste: "Artiste 4",
    annee: "2021",
    technique: "Photographie argentique",
    dim: "80 × 60 cm",
    img: "images/oeuvre-1.jpg",
    desc: "Description de l'œuvre 4."
  },
  {
    titre: "Titre de l'œuvre 5",
    artiste: "Artiste 5",
    annee: "2020",
    technique: "Encre sur papier",
    dim: "90 × 70 cm",
    img: "images/oeuvre-1.jpg",
    desc: "Description de l'œuvre 5."
  },
  {
    titre: "Titre de l'œuvre 6",
    artiste: "Artiste 6",
    annee: "2019",
    technique: "Installation lumineuse",
    dim: "200 × 150 cm",
    img: "images/oeuvre-1.jpg",
    desc: "Description de l'œuvre 6."
  },
  {
    titre: "Titre de l'œuvre 7",
    artiste: "Artiste 7",
    annee: "2025",
    technique: "Art génératif",
    dim: "160 × 90 cm",
    img: "images/oeuvre-1.jpg",
    desc: "Description de l'œuvre 7."
  },
  {
    titre: "Titre de l'œuvre 8",
    artiste: "Artiste 8",
    annee: "2026",
    technique: "Sculpture numérique",
    dim: "110 × 110 cm",
    img: "images/oeuvre-1.jpg",
    desc: "Description de l'œuvre 8."
  }
];

const rotonde = document.querySelector(".rotonde");
const crans = document.querySelectorAll(".cran");

function updateRotonde() {
  if (!rotonde) return;

  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? window.scrollY / max : 0;
  const angle = ratio * 315;

  rotonde.style.setProperty("--angle", `${angle}deg`);
}

window.addEventListener("scroll", updateRotonde, { passive: true });
window.addEventListener("resize", updateRotonde);
updateRotonde();

const modale = document.querySelector("#fiche-oeuvre");
const ficheNumero = document.querySelector("#fiche-numero");
const ficheImg = document.querySelector("#fiche-img");
const ficheTitre = document.querySelector("#fiche-titre");
const ficheArtiste = document.querySelector("#fiche-artiste");
const ficheAnnee = document.querySelector("#fiche-annee");
const ficheTechnique = document.querySelector("#fiche-technique");
const ficheDim = document.querySelector("#fiche-dim");
const ficheDesc = document.querySelector("#fiche-desc");
const btnFermer = document.querySelector("#fermer");
const btnPrev = document.querySelector("#btn-prev");
const btnNext = document.querySelector("#btn-next");
const tableaux = document.querySelectorAll(".tableau");

let indexActuel = 0;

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

  ficheNumero.textContent = `Œuvre ${numero} / ${total}`;
  ficheImg.src = oeuvre.img;
  ficheImg.alt = oeuvre.titre;
  ficheTitre.textContent = oeuvre.titre;
  ficheArtiste.textContent = oeuvre.artiste;
  ficheAnnee.textContent = oeuvre.annee;
  ficheTechnique.textContent = oeuvre.technique;
  ficheDim.textContent = oeuvre.dim;
  ficheDesc.textContent = oeuvre.desc;

  indexActuel = index;

  if (!modale.open) {
    modale.showModal();
  }
}

tableaux.forEach((tableau, index) => {
  tableau.addEventListener("click", () => {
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
  if (!modale?.open) return;

  if (event.key === "ArrowRight") {
    event.preventDefault();
    const suivant = (indexActuel + 1) % oeuvres.length;
    afficherOeuvre(suivant);
    scrollVersOeuvre(suivant);
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    const precedent = (indexActuel - 1 + oeuvres.length) % oeuvres.length;
    afficherOeuvre(precedent);
    scrollVersOeuvre(precedent);
  }
});
