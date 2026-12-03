const symbolesVisuels = {
    7: "7️⃣",
    diamant: "💎",
    etoile: "⭐",
    cloche: "🔔",
    cerise: "🍒",
    BAR: "BAR"
};
const symbolesAnimation = Object.values(symbolesVisuels);
let solde = 100;

document.getElementById("spin-form").addEventListener("submit", (event) => {
    event.preventDefault();
    lancerMachine();
});
document.getElementById("mise").addEventListener("input", (event) => {
    event.currentTarget.setCustomValidity("");
});

async function lancerMachine() {
    const bouton = document.getElementById("spin-button");
    const rouleaux = Array.from(document.querySelectorAll(".reel"));
    const inputMise = document.getElementById("mise");
    const message = document.getElementById("gain");
    const machine = document.getElementById("machine");

    if (!inputMise.reportValidity()) {
        return;
    }

    const mise = Number(inputMise.value);
    if (!Number.isSafeInteger(mise) || mise < 1 || mise > solde) {
        inputMise.setCustomValidity("La mise doit être un entier positif inférieur ou égal au solde.");
        inputMise.reportValidity();
        return;
    }

    inputMise.setCustomValidity("");
    const debut = Date.now();
    bouton.disabled = true;
    inputMise.disabled = true;
    machine.setAttribute("aria-busy", "true");
    message.textContent = "Lancement en cours.";

    rouleaux.forEach((rouleau) => rouleau.classList.add("spinning"));
    const animation = window.setInterval(() => {
        rouleaux.forEach((rouleau) => {
            rouleau.textContent =
                symbolesAnimation[Math.floor(Math.random() * symbolesAnimation.length)];
        });
    }, 75);

    try {
        const reponse = await fetch("/api/spin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mise })
        });
        const resultat = await reponse.json();

        if (!reponse.ok) {
            throw new Error(resultat.error || "Erreur lors du lancement");
        }
        if (!Array.isArray(resultat.rouleaux) || resultat.rouleaux.length !== 3) {
            throw new Error("La réponse du serveur est invalide.");
        }
        if (!Number.isSafeInteger(resultat.gain) || resultat.gain < 0) {
            throw new Error("Le gain reçu du serveur est invalide.");
        }

        const tempsRestant = Math.max(0, 900 - (Date.now() - debut));
        await new Promise((resolve) => window.setTimeout(resolve, tempsRestant));
        rouleaux.forEach((rouleau, index) => {
            const symbole = resultat.rouleaux[index];
            rouleau.textContent = symbolesVisuels[symbole] || String(symbole);
        });

        solde = solde - mise + resultat.gain;
        document.getElementById("solde").textContent = String(solde);
        inputMise.max = String(solde);
        if (solde > 0 && Number(inputMise.value) > solde) {
            inputMise.value = String(solde);
        }

        if (resultat.gain > 0) {
            message.textContent = `Gain : ${resultat.gain}`;
        } else {
            message.textContent = "Tirage terminé.";
        }
    } catch (erreur) {
        console.error("Erreur :", erreur);
        message.textContent = erreur.message || "Impossible de lancer la machine.";
    } finally {
        window.clearInterval(animation);
        rouleaux.forEach((rouleau) => rouleau.classList.remove("spinning"));
        bouton.disabled = solde === 0;
        inputMise.disabled = solde === 0;
        machine.setAttribute("aria-busy", "false");
    }
}
