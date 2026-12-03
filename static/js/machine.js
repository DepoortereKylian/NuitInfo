
const bouton = document.getElementById("bouton-jouer");
const message = document.getElementById("message");
const affichageJetons = document.getElementById("jetons");
const historique = document.getElementById("historique");

const rouleaux = [
    document.getElementById("rouleau1"),
    document.getElementById("rouleau2"),
    document.getElementById("rouleau3")
];

const symboles = ["🍎", "⭐", "💎", "🚀", "🌙"];

// Récupération du solde au chargement.
async function chargerSolde() {
    try {
        const reponse = await fetch("/api/balance");
        if (!reponse.ok) throw new Error("Erreur serveur");

        const donnees = await reponse.json();
        affichageJetons.textContent = donnees.jetons;
    } catch (erreur) {
        message.textContent = "Impossible de charger les jetons.";
    }
}

// Animation des rouleaux.
function animerRouleaux() {
    rouleaux.forEach(rouleau => {
        rouleau.classList.add("animation");
        rouleau.textContent =
            symboles[Math.floor(Math.random() * symboles.length)];
    });
}

function arreterAnimation(resultat) {
    rouleaux.forEach((rouleau, index) => {
        rouleau.classList.remove("animation");
        rouleau.textContent = resultat[index];
    });
}

// Ajout d'un tirage à l'historique.
function ajouterHistorique(resultat, gain) {
    const ligne = document.createElement("li");

    ligne.textContent =
        `${resultat.join(" ")} — ${gain > 0 ? "+" + gain : "Aucun gain"} jeton(s)`;

    historique.prepend(ligne);

    // Garder uniquement les cinq derniers tirages.
    while (historique.children.length > 5) {
        historique.lastElementChild.remove();
    }
}

// Lancement de la machine.
async function lancerMachine() {
    bouton.disabled = true;
    message.textContent = "La machine tourne...";

    animerRouleaux();

    try {
        const reponse = await fetch("/api/spin", {
            method: "POST"
        });

        if (!reponse.ok) throw new Error("Erreur serveur");

        const donnees = await reponse.json();

        // Petite durée d'animation avant d'afficher le résultat.
        await new Promise(resolve => setTimeout(resolve, 1200));

        arreterAnimation(donnees.symboles);

        affichageJetons.textContent = donnees.jetons;

        if (donnees.gain > 0) {
            message.textContent =
                `🎉 Bravo ! Tu gagnes ${donnees.gain} jetons !`;
        } else {
            message.textContent =
                "Pas de gain cette fois. Réessaie !";
        }

        ajouterHistorique(donnees.symboles, donnees.gain);

    } catch (erreur) {
        rouleaux.forEach(rouleau => {
            rouleau.classList.remove("animation");
        });

        message.textContent =
            "Une erreur est survenue. Réessaie plus tard.";

    } finally {
        bouton.disabled = false;
    }
}

bouton.addEventListener("click", lancerMachine);

chargerSolde();
