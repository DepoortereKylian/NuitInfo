URL_OLLAMA = "http://localhost:11434/api/chat"
import requests
MODELE = "llama3.2:3b"
DELAI_MAX = 10
PROMPT_SYSTEME =  "tu es le guide du musée, tu ne réponds qu'aux questions sur le musée, tu dis quand tu n'es pas sûr"

appels_total = 0
appels_secours = 0


def reponse_secours(raison):
    sortie = {"texte": "Un problème est survenu, continue de visiter le musée sans le copilote", "source": "secours"}
    print(raison)
    return sortie

def construire_messages(prompt):
    return [
        {"role": "system", "content": PROMPT_SYSTEME},
        {"role": "user", "content": prompt}
    ]


if __name__ == "__main__":
    print(reponse_secours("IA Secours : test"))
    print(construire_messages("IA Secours : test"))
    r = requests.get("http://localhost:11434/api/tags")
    print(r.status_code)