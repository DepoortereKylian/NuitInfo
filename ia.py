import requests

URL_OLLAMA = "http://localhost:11434/api/chat"
MODELE = "llama3.2:3b"
DELAI_MAX = 30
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

def interroger_ollama(messages):
    corps = {"model": MODELE, "messages": messages, "stream": False}
    reponse = requests.post(URL_OLLAMA, json=corps, timeout=DELAI_MAX)
    reponse.raise_for_status()
    donnees = reponse.json()
    return donnees["message"]["content"]

def appeler_ia(prompt):
    global appels_total, appels_secours
    appels_total += 1
    try:
        texte = interroger_ollama(construire_messages(prompt))
        if not texte.strip():
            raise ValueError("réponse vide")
        return {"texte": texte, "source": "ia"}
    except (requests.exceptions.RequestException, KeyError, ValueError) as erreur:
        appels_secours += 1
        return reponse_secours(str(erreur))


if __name__ == "__main__":
    print(reponse_secours("IA Secours : test"))
    print(construire_messages("IA Secours : test"))
    print(appeler_ia("sommes nous dans un musée"))