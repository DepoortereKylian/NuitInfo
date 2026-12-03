const formulaireTirage = document.getElementById("spin-form");
const symbolsForAnimation = ["7️⃣", "💎", "⭐", "🔔", "🌍", "🏛️"];
const nomsRaretes = {
    commune: "Commune",
    rare: "Rare",
    epique: "Épique",
    legendaire: "Légendaire"
};
const inputMise = document.getElementById("mise");
const boutonTirage = document.getElementById("spin-button");
const resultatTirage = document.getElementById("tirage-result");
const emplacementsRouleaux = Array.from(document.querySelectorAll(".reel"));
const carteTiree = document.getElementById("carte-tiree");

inputMise.addEventListener("input", () => inputMise.setCustomValidity(""));

formulaireTirage.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!inputMise.reportValidity()) {
        return;
    }

    const mise = Number(inputMise.value);
    const soldeActuel = Number(document.querySelector("[data-jetons]").textContent);
    if (!Number.isSafeInteger(mise) || mise < 1 || mise > soldeActuel) {
        inputMise.setCustomValidity("La mise doit être un nombre entier inférieur ou égal au solde.");
        inputMise.reportValidity();
        return;
    }

    inputMise.setCustomValidity("");
    inputMise.disabled = true;
    boutonTirage.disabled = true;
    formulaireTirage.setAttribute("aria-busy", "true");
    resultatTirage.textContent = "Les rouleaux tournent…";
    carteTiree.replaceChildren();
    emplacementsRouleaux.forEach((rouleau) => rouleau.classList.add("spinning"));

    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animationAutorisee =
        !motionPreference.matches && !document.body.classList.contains("mode-accessible");
    const animation = animationAutorisee
        ? window.setInterval(() => {
            if (motionPreference.matches || document.body.classList.contains("mode-accessible")) {
                return;
            }
            emplacementsRouleaux.forEach((rouleau) => {
                rouleau.textContent =
                    symbolsForAnimation[Math.floor(Math.random() * symbolsForAnimation.length)];
            });
        }, 75)
        : null;
    const debut = Date.now();

    try {
        const reponse = await fetch("/api/spin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mise })
        });
        let resultat;
        try {
            resultat = await reponse.json();
        } catch (_erreur) {
            throw new Error("Le musée n’a pas pu lire le résultat. Réessaie dans un instant.");
        }
        if (!reponse.ok) {
            throw new Error(resultat.error || "Le tirage n’a pas pu être effectué.");
        }
        if (
            !Array.isArray(resultat.symboles) ||
            resultat.symboles.length !== 3 ||
            !Number.isSafeInteger(resultat.solde) ||
            !Number.isSafeInteger(resultat.fragments)
        ) {
            throw new Error("La réponse du musée est incomplète. Aucun jeton n’a été modifié.");
        }

        if (animationAutorisee) {
            await new Promise((resolve) => {
                window.setTimeout(resolve, Math.max(0, 900 - (Date.now() - debut)));
            });
        }
        emplacementsRouleaux.forEach((rouleau, index) => {
            rouleau.textContent = resultat.symboles[index];
        });
        window.mettreAJourJetons(resultat.solde);
        document.getElementById("fragments").textContent = String(resultat.fragments);
        inputMise.max = String(resultat.solde);
        if (resultat.solde > 0 && Number(inputMise.value) > resultat.solde) {
            inputMise.value = String(resultat.solde);
        }

        if (resultat.carte) {
            resultatTirage.textContent = resultat.conversion_fragment
                ? `Tes cinq fragments deviennent une carte commune ! Solde : ${resultat.solde} jetons.`
                : `Carte d’invention débloquée ! Solde : ${resultat.solde} jetons.`;
            afficherCarte(resultat.carte);
        } else {
            resultatTirage.textContent =
                `Pas d’alignement : tu gagnes un fragment (${resultat.fragments}/5). Solde : ${resultat.solde} jetons.`;
        }
        jouerSon();
    } catch (erreur) {
        console.error("Erreur de tirage :", erreur);
        resultatTirage.textContent = erreur.message || "Le musée n’a pas pu terminer le tirage.";
    } finally {
        if (animation !== null) {
            window.clearInterval(animation);
        }
        emplacementsRouleaux.forEach((rouleau) => rouleau.classList.remove("spinning"));
        formulaireTirage.setAttribute("aria-busy", "false");
        inputMise.disabled = Number(inputMise.max) < 1;
        boutonTirage.disabled = Number(inputMise.max) < 1;
    }
});

function afficherCarte(carte) {
    const element = document.createElement("article");
    element.className = "drawn-card reveal";

    const emoji = document.createElement("span");
    emoji.className = "invention-emoji";
    emoji.setAttribute("aria-hidden", "true");
    emoji.textContent = carte.emoji;
    element.append(emoji);

    const rarete = document.createElement("span");
    rarete.className = `rarity rarity-${carte.rarete}`;
    rarete.textContent = nomsRaretes[carte.rarete] || carte.rarete;
    element.append(rarete);

    const titre = document.createElement("h3");
    titre.textContent = carte.nom;
    element.append(titre);

    const description = document.createElement("p");
    description.textContent = `${carte.annee} · ${carte.description}`;
    element.append(description);

    const lien = document.createElement("a");
    lien.className = "button button-secondary";
    lien.href = `/inventions/${encodeURIComponent(carte.id)}`;
    lien.textContent = "Lire la fiche · +2 jetons";
    element.append(lien);

    const boutonHistoire = document.createElement("button");
    boutonHistoire.className = "button button-primary";
    boutonHistoire.type = "button";
    boutonHistoire.dataset.storyCard = carte.id;
    boutonHistoire.textContent = "Écouter le Conservateur";
    element.append(boutonHistoire);

    const histoire = document.createElement("div");
    histoire.className = "live-panel";
    histoire.dataset.cardStoryResult = "";
    histoire.setAttribute("aria-live", "polite");
    element.append(histoire);
    carteTiree.append(element);
}

document.addEventListener("click", async (event) => {
    const bouton = event.target.closest("[data-story-card]");
    if (!bouton) {
        return;
    }
    bouton.disabled = true;
    const destination = bouton.parentElement.querySelector("[data-card-story-result]");
    try {
        const reponse = await fetch("/api/conservateur", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                action: "histoire",
                invention_id: bouton.dataset.storyCard,
                niveau: "adulte"
            })
        });
        const donnees = await reponse.json();
        if (!reponse.ok) {
            throw new Error(donnees.error || "Le Conservateur ne peut pas répondre pour le moment.");
        }
        destination.textContent = `${donnees.mode === "ia" ? "Conservateur IA" : "Conservateur local"} : ${donnees.reponse}`;
    } catch (erreur) {
        destination.textContent = erreur.message;
    } finally {
        bouton.disabled = false;
    }
});

function jouerSon() {
    const accessible = document.body.classList.contains("mode-accessible");
    let activerSon = false;
    try {
        activerSon = localStorage.getItem("musee.sonActive") === "true";
    } catch (erreur) {
        console.warn("Le son reste désactivé car les préférences sont inaccessibles.", erreur);
    }
    if (accessible || !activerSon) {
        return;
    }
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) {
            return;
        }
        const contexte = new AudioContext();
        const oscillateur = contexte.createOscillator();
        const volume = contexte.createGain();
        oscillateur.type = "sine";
        oscillateur.frequency.setValueAtTime(520, contexte.currentTime);
        oscillateur.frequency.exponentialRampToValueAtTime(780, contexte.currentTime + 0.12);
        volume.gain.setValueAtTime(0.06, contexte.currentTime);
        volume.gain.exponentialRampToValueAtTime(0.001, contexte.currentTime + 0.16);
        oscillateur.connect(volume);
        volume.connect(contexte.destination);
        oscillateur.start();
        oscillateur.stop(contexte.currentTime + 0.17);
        oscillateur.addEventListener("ended", () => contexte.close());
    } catch (erreur) {
        console.warn("Le son du tirage n’a pas pu être joué.", erreur);
    }
}
