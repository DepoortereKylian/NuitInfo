const preferenceKeys = {
    accessible: "musee.modeAccessible",
    dyslexie: "musee.modeDyslexie",
    son: "musee.sonActive"
};

function lirePreference(cle) {
    try {
        return localStorage.getItem(cle) === "true";
    } catch (erreur) {
        console.warn("Les préférences ne peuvent pas être lues.", erreur);
        return false;
    }
}

function enregistrerPreference(cle, valeur) {
    try {
        localStorage.setItem(cle, String(valeur));
    } catch (erreur) {
        console.warn("Les préférences ne peuvent pas être mémorisées.", erreur);
    }
}

window.mettreAJourJetons = (solde) => {
    if (!Number.isSafeInteger(solde) || solde < 0) {
        return;
    }
    document.querySelectorAll("[data-jetons]").forEach((element) => {
        element.textContent = String(solde);
    });
    const mise = document.getElementById("mise");
    if (mise) {
        mise.max = String(solde);
        if (solde > 0 && Number(mise.value) > solde) {
            mise.value = String(solde);
        }
    }
};

const commandes = [
    {
        id: "mode-accessible",
        cle: preferenceKeys.accessible,
        classe: "mode-accessible",
        actif: lirePreference(preferenceKeys.accessible)
    },
    {
        id: "mode-dyslexie",
        cle: preferenceKeys.dyslexie,
        classe: "mode-dyslexie",
        actif: lirePreference(preferenceKeys.dyslexie)
    }
];

commandes.forEach(({ id, cle, classe, actif }) => {
    const bouton = document.getElementById(id);
    document.body.classList.toggle(classe, actif);
    bouton.setAttribute("aria-pressed", String(actif));
    bouton.addEventListener("click", () => {
        const nouvelEtat = bouton.getAttribute("aria-pressed") !== "true";
        bouton.setAttribute("aria-pressed", String(nouvelEtat));
        document.body.classList.toggle(classe, nouvelEtat);
        enregistrerPreference(cle, nouvelEtat);
        if (id === "mode-accessible") {
            actualiserBoutonSon();
        }
    });
});

const boutonSon = document.getElementById("mode-son");
let sonActif = lirePreference(preferenceKeys.son);

function actualiserBoutonSon() {
    const estMuet = document.body.classList.contains("mode-accessible");
    const joue = sonActif && !estMuet;
    boutonSon.setAttribute("aria-pressed", String(joue));
    boutonSon.textContent = joue ? "Sons activés" : "Sons désactivés";
}

boutonSon.addEventListener("click", () => {
    if (document.body.classList.contains("mode-accessible")) {
        document.getElementById("annonce-globale").textContent =
            "Les sons restent désactivés en mode accessible.";
        return;
    }
    sonActif = !sonActif;
    enregistrerPreference(preferenceKeys.son, sonActif);
    actualiserBoutonSon();
});

actualiserBoutonSon();
