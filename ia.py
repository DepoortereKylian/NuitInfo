import requests

URL_OLLAMA = "http://localhost:11434/api/chat"
MODELE = "llama3.2:3b"
DELAI_MAX = 30
PROMPT_SYSTEME = """Tu es le copilote du Musée des réussites de l'Humanité. Ce musée présente les inventions, découvertes et innovations de 2006 à 2046.

Règles à suivre toujours :
1. Réponds en français, en 3 phrases courtes maximum, sans faute d'orthographe.
2. Tu ne parles que du musée et des grandes inventions et découvertes de l'Humanité. Pour tout autre sujet (cuisine, devoirs, politique...), refuse en une phrase et propose de visiter le musée.
3. Tu ne connais PAS le contenu exact du musée. N'affirme jamais qu'une salle, une exposition ou un objet existe dans le musée, et n'invente jamais de nom, de date ou de lieu.
4. Si tu n'es pas sûr, ou si on te parle d'un objet que tu ne connais pas, dis-le clairement, par exemple : « Je ne suis pas certain de cela » ou « Je n'ai pas cette information ».
5. Tu es une intelligence artificielle et tu peux te tromper : invite à vérifier les informations précises auprès des salles du musée."""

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

def statistiques():
    return {"appels": appels_total, "secours": appels_secours, "modele": MODELE}


if __name__ == "__main__":
    print(reponse_secours("IA Secours : test"))
    print(construire_messages("IA Secours : test"))
    print(appeler_ia("sommes nous dans un musée"))
    print(appeler_ia("Bonjour"))
    print(statistiques())