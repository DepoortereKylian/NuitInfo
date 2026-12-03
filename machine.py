import random


multiplicateur = {
    7: 20,
    "diamant": 10,
    "etoile": 5,
    "cloche": 3,
    "cerise": 2,
    "BAR": 1,
}

poids = {
    7: 1,
    "diamant": 2,
    "etoile": 3,
    "cloche": 4,
    "cerise": 5,
    "BAR": 5,
}


def tirer_rouleau():
    symboles = list(poids.keys())
    chances = list(poids.values())
    return random.choices(symboles, weights=chances, k=1)[0]


def jouer_tour(mise):
    rouleaux = [tirer_rouleau(), tirer_rouleau(), tirer_rouleau()]
    print(rouleaux[0], "|", rouleaux[1], "|", rouleaux[2])

    if rouleaux[0] == rouleaux[1] and rouleaux[1] == rouleaux[2]:
        gain = mise * multiplicateur[rouleaux[0]]
        print("Trois symboles identiques ! Vous gagnez", gain, "credits.")
        return gain

    print("Perdu : il faut trois symboles identiques.")
    return 0


def demander_mise(solde):
    while True:
        saisie = input("Mise (ou 'q' pour quitter) : ").strip().lower()

        if saisie == "q":
            return None

        try:
            mise = int(saisie)
        except ValueError:
            print("Entrez un nombre entier ou 'q'.")
            continue

        if mise <= 0:
            print("La mise doit etre superieure a zero.")
        elif mise > solde:
            print("Vous ne pouvez pas miser plus que votre solde.")
        else:
            return mise


def jouer():
    solde = 100
    print("=== Machine a sous ===")
    print("Alignez trois symboles identiques pour gagner.")
    print("Multiplicateurs :")
    for symbole in multiplicateur:
        print(symbole, "x", multiplicateur[symbole])

    while solde > 0:
        print("\nSolde :", solde, "credits.")
        mise = demander_mise(solde)

        if mise is None:
            break

        solde = solde - mise
        gain = jouer_tour(mise)
        solde = solde + gain

    if solde == 0:
        print("Vous n'avez plus de credits.")

    print("Fin de la partie. Solde final :", solde, "credits.")


def lancer_machine(mise=1):
    if isinstance(mise, bool) or not isinstance(mise, int) or mise <= 0:
        raise ValueError("La mise doit etre un entier superieur a zero.")

    rouleaux = [tirer_rouleau(), tirer_rouleau(), tirer_rouleau()]
    gain = 0

    if rouleaux[0] == rouleaux[1] and rouleaux[1] == rouleaux[2]:
        gain = mise * multiplicateur[rouleaux[0]]

    return {
        "rouleaux": rouleaux,
        "gain": gain,
    }
