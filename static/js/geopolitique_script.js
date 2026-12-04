const THEME_LABEL = "Géopolitique";

const oeuvres = [
  {
    titre: "Sylvain Durif devient président de la galaxie",
    auteur: "N/A",
    annee: "2027",
    domaine: "Diplomatie intergalactique",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/geopolitique/sylvain_durif.svg",
    desc: "Sylvain Durif, surnommé « l'Homme Vert », devient le dirigeant suprême de la galaxie après avoir été choisi par des civilisations extraterrestres. Il prend alors la tête d'une fédération intergalactique et impose une nouvelle organisation politique et spirituelle à travers l'univers."
  },
  {
    titre: "Le taux de chômage des post-BUT atteint les 98 %",
    auteur: "N/A",
    annee: "2028",
    domaine: "Société · Emploi",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/geopolitique/chomage_but.svg",
    desc: "Crise majeure de l'emploi touchant les diplômés de Bachelor Universitaire de Technologie (BUT). En raison de l'automatisation, de l'intelligence artificielle et du manque de recrutements, une grande partie des jeunes diplômés ne parvient plus à trouver un emploi correspondant à sa formation. Le taux de chômage atteint alors un niveau record de 98 %, provoquant une inquiétude dans l'enseignement supérieur."
  },
  {
    titre: "Les États-Unis prennent le contrôle du monde financier",
    auteur: "N/A",
    annee: "2035",
    domaine: "Économie mondiale",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/geopolitique/finance_usa.svg",
    desc: "Les États-Unis renforcent considérablement leur influence sur le système financier mondial grâce à la domination du dollar, au contrôle de grandes infrastructures financières et au développement de nouvelles technologies économiques. Cette situation leur permettrait d'exercer une influence majeure sur les échanges commerciaux, les banques et les marchés financiers internationaux."
  },
  {
    titre: "Elon Musk se clone et envahit le monde",
    auteur: "N/A",
    annee: "2046",
    domaine: "Pouvoir · Technocratie",
    epoque: "Prospective (2027–2046)",
    img: "../static/img/geopolitique/clones_musk.svg",
    desc: "Grâce aux progrès du clonage humain et de l'intelligence artificielle, Elon Musk crée plusieurs clones de lui-même afin de multiplier ses capacités de direction et son influence mondiale. Ces clones prennent progressivement le contrôle de grandes entreprises, de technologies et d'infrastructures stratégiques, provoquant une crise mondiale du pouvoir."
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
