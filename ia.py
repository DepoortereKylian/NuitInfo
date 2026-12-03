URL_OLLAMA = "http://localhost:11434/api/chat"
MODELE = "llama3.2:3b"
DELAI_MAX = 10
PROMPT_SYSTEME = ...

appels_total = 0
appels_secours = 0


def reponse_secours(raison):
    sortie = {"texte": "Un problème est survenu,  continue de visiter le musée sans le copilote", "source": "secours"}
    print(raison)
    return sortie

if __name__ == "__main__":
    print(reponse_secours("IA Secours : test"))