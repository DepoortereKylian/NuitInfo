async function demanderConservateur(donnees) {
    const reponse = await fetch("/api/conservateur", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(donnees)
    });
    let resultat;
    try {
        resultat = await reponse.json();
    } catch (_erreur) {
        throw new Error("Le Conservateur n’a pas pu répondre. Réessaie dans un instant.");
    }
    if (!reponse.ok) {
        throw new Error(resultat.error || "Le Conservateur ne peut pas répondre pour le moment.");
    }
    return resultat;
}

function afficherReponse(element, texte, mode) {
    element.textContent = `${mode === "ia" ? "Conservateur IA" : "Conservateur local"} : ${texte}`;
}

const formulaireVisite = document.getElementById("visite-form");
if (formulaireVisite) {
    formulaireVisite.addEventListener("submit", async (event) => {
        event.preventDefault();
        const resultat = document.getElementById("visite-result");
        const cases = Array.from(formulaireVisite.querySelectorAll('input[name="interets"]:checked'));
        const bouton = formulaireVisite.querySelector('button[type="submit"]');
        if (cases.length > 4) {
            resultat.textContent = "Choisis au maximum quatre centres d’intérêt.";
            return;
        }
        bouton.disabled = true;
        resultat.textContent = "Le Conservateur prépare ton parcours…";
        try {
            const donnees = await demanderConservateur({
                action: "visite",
                interets: cases.map((caseInteret) => caseInteret.value)
            });
            afficherReponse(resultat, donnees.reponse, donnees.mode);
        } catch (erreur) {
            resultat.textContent = erreur.message;
        } finally {
            bouton.disabled = false;
        }
    });
}

document.querySelectorAll(".story-form").forEach((formulaire) => {
    formulaire.addEventListener("submit", async (event) => {
        event.preventDefault();
        const resultat = formulaire.parentElement.querySelector("[data-story-result]");
        const bouton = formulaire.querySelector('button[type="submit"]');
        bouton.disabled = true;
        resultat.textContent = "Le Conservateur prépare son récit…";
        try {
            const donnees = await demanderConservateur({
                action: "histoire",
                invention_id: formulaire.dataset.invention,
                niveau: formulaire.elements.niveau.value
            });
            afficherReponse(resultat, donnees.reponse, donnees.mode);
        } catch (erreur) {
            resultat.textContent = erreur.message;
        } finally {
            bouton.disabled = false;
        }
    });
});

const boutonQuiz = document.getElementById("quiz-start");
if (boutonQuiz) {
    let questionActive = null;
    const panneauQuiz = document.getElementById("quiz-play");
    const resultatQuiz = document.getElementById("quiz-result");

    boutonQuiz.addEventListener("click", async () => {
        boutonQuiz.disabled = true;
        panneauQuiz.setAttribute("aria-busy", "true");
        resultatQuiz.textContent = "Le Conservateur cherche dans les archives…";
        try {
            questionActive = await demanderConservateur({ action: "quiz" });
            document.getElementById("quiz-question").textContent = questionActive.question;
            panneauQuiz.hidden = false;
            resultatQuiz.textContent = questionActive.mode === "local"
                ? "Question préparée à partir des archives locales."
                : "Question préparée par le Conservateur IA.";
        } catch (erreur) {
            resultatQuiz.textContent = erreur.message;
        } finally {
            boutonQuiz.disabled = false;
            panneauQuiz.setAttribute("aria-busy", "false");
        }
    });

    panneauQuiz.addEventListener("click", async (event) => {
        const bouton = event.target.closest("[data-quiz-answer]");
        if (!bouton || !questionActive) {
            return;
        }
        panneauQuiz.querySelectorAll("[data-quiz-answer]").forEach((choix) => {
            choix.disabled = true;
        });
        panneauQuiz.setAttribute("aria-busy", "true");
        try {
            const resultat = await demanderConservateur({
                action: "reponse",
                id: questionActive.id,
                reponse: bouton.dataset.quizAnswer === "true"
            });
            window.mettreAJourJetons(resultat.solde);
            resultatQuiz.textContent = resultat.correcte
                ? `Bonne réponse ! +${resultat.recompense} jetons. ${resultat.explication}`
                : `Ce n’est pas la bonne réponse. ${resultat.explication}`;
            questionActive = null;
        } catch (erreur) {
            resultatQuiz.textContent = erreur.message;
        } finally {
            panneauQuiz.querySelectorAll("[data-quiz-answer]").forEach((choix) => {
                choix.disabled = false;
            });
            panneauQuiz.setAttribute("aria-busy", "false");
        }
    });
}
