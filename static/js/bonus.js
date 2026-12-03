const codeSecret = [
    "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
    "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight",
    "b", "a"
];
let progressionCode = 0;
let secretDemande = false;

document.addEventListener("keydown", async (event) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
    }
    if (document.querySelector('[aria-busy="true"]')) {
        return;
    }
    progressionCode = event.key.toLowerCase() === codeSecret[progressionCode].toLowerCase()
        ? progressionCode + 1
        : 0;
    if (progressionCode !== codeSecret.length || secretDemande) {
        return;
    }

    secretDemande = true;
    try {
        const reponse = await fetch("/api/easter-egg", { method: "POST" });
        let resultat;
        try {
            resultat = await reponse.json();
        } catch (_erreur) {
            throw new Error("Le bonus secret n’a pas pu être ouvert. Réessaie dans un instant.");
        }
        if (!reponse.ok) {
            throw new Error(resultat.error || "La carte secrète n’a pas pu être ouverte.");
        }
        window.mettreAJourJetons(resultat.solde);
        document.body.classList.add("coin-rain");
        const annonce = resultat.deja_debloque
            ? "La carte secrète est déjà dans ta collection."
            : "Pluie de jetons ! La carte secrète Souvenir effacé a rejoint ta collection.";
        document.getElementById("annonce-globale").textContent = annonce;
        window.setTimeout(() => document.body.classList.remove("coin-rain"), 1700);
    } catch (erreur) {
        console.error("Erreur du bonus secret :", erreur);
        document.getElementById("annonce-globale").textContent = erreur.message;
    } finally {
        progressionCode = 0;
        secretDemande = false;
    }
});
