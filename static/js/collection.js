const filtreRarete = document.getElementById("filtre-rarete");
const cartesCollection = Array.from(document.querySelectorAll(".collection-card"));
const messageFiltre = document.getElementById("filtre-vide");

filtreRarete.addEventListener("change", () => {
    const rarete = filtreRarete.value;
    let visibles = 0;
    cartesCollection.forEach((carte) => {
        const afficher = rarete === "toutes" || carte.dataset.rarete === rarete;
        carte.hidden = !afficher;
        visibles += Number(afficher);
    });
    messageFiltre.hidden = visibles !== 0;
});
