(() => {
    "use strict";

    const rarityNames = {
        common: "Commune",
        rare: "Rare",
        epic: "Épique",
        legendary: "Légendaire"
    };
    const konamiCode = [
        "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
        "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight",
        "b", "a"
    ];
    const activeWidgets = new Set();
    let defaultClient = null;
    let konamiPosition = 0;
    let nextWidgetId = 1;

    function createClient(options = {}) {
        const apiBase = (options.apiBase || "/api/casino").replace(/\/+$/, "");

        async function request(path, method = "GET", data) {
            const response = await fetch(`${apiBase}${path}`, {
                method,
                credentials: "include",
                headers: data === undefined ? {} : { "Content-Type": "application/json" },
                body: data === undefined ? undefined : JSON.stringify(data)
            });
            let result;
            try {
                result = await response.json();
            } catch (_error) {
                throw new Error("Le serveur casino a renvoyé une réponse illisible.");
            }
            if (!response.ok) {
                const error = result.error;
                const message = typeof error === "string" ? error : error?.message;
                throw new Error(message || `Erreur API (${response.status}).`);
            }
            return result;
        }

        return {
            getConfig: () => request("/config"),
            getState: () => request("/state"),
            spin: (mise) => request("/spin", "POST", { mise }),
            reward: (event, eventId) => request(
                "/reward",
                "POST",
                eventId ? { event, event_id: eventId } : { event }
            ),
            story: (cardId, niveau) => request(
                "/conservateur",
                "POST",
                { action: "histoire", card_id: cardId, niveau }
            ),
            askQuestion: () => request("/conservateur", "POST", { action: "question" }),
            answerQuestion: (questionId, answer) => request(
                "/conservateur",
                "POST",
                { action: "reponse", question_id: questionId, reponse: answer }
            ),
            unlockSecret: () => request("/easter-egg", "POST")
        };
    }

    function makeElement(tag, className, text) {
        const element = document.createElement(tag);
        if (className) {
            element.className = className;
        }
        if (text !== undefined) {
            element.textContent = text;
        }
        return element;
    }

    function validateState(state) {
        return state
            && Number.isSafeInteger(state.tokens)
            && state.tokens >= 0
            && Number.isSafeInteger(state.fragments)
            && state.fragments >= 0
            && state.collection
            && typeof state.collection === "object";
    }

    function mount(selector, options = {}) {
        const container = typeof selector === "string"
            ? document.querySelector(selector)
            : selector;
        if (!container || typeof container.replaceChildren !== "function") {
            throw new Error("CasinoWidget.mount : conteneur introuvable.");
        }

        const client = createClient(options);
        defaultClient = client;
        const id = nextWidgetId++;
        const root = makeElement("section", "casino-widget");
        root.setAttribute("aria-label", "Machine à sous et Conservateur");
        container.replaceChildren(root);

        const heading = makeElement("h2", "casino-title", options.title || "Salle des tirages");
        const wallet = makeElement("p", "casino-wallet");
        wallet.append(
            makeElement("span", "", "Jetons fictifs : "),
            makeElement("strong", "casino-token-count", "…")
        );
        const fragments = makeElement("p", "casino-fragments", "Fragments : 0 / 5");

        const reelGroup = makeElement("div", "casino-reels");
        reelGroup.setAttribute("role", "group");
        reelGroup.setAttribute("aria-label", "Trois rouleaux");
        const reels = [];
        for (let index = 0; index < 3; index += 1) {
            const reel = makeElement("span", "casino-reel", "◇");
            reel.setAttribute("aria-label", `Rouleau ${index + 1}`);
            reelGroup.append(reel);
            reels.push(reel);
        }

        const form = makeElement("form", "casino-controls");
        const betLabel = makeElement("label", "casino-bet-label", "Mise en jetons fictifs");
        const betInput = makeElement("input", "casino-bet");
        betInput.id = `casino-bet-${id}`;
        betInput.name = "mise";
        betInput.type = "number";
        betInput.min = "1";
        betInput.step = "1";
        betInput.value = "1";
        betInput.required = true;
        betLabel.htmlFor = betInput.id;
        const spinButton = makeElement("button", "casino-button casino-button-primary", "Lancer");
        spinButton.type = "submit";
        const soundButton = makeElement("button", "casino-button casino-sound", "Son désactivé");
        soundButton.type = "button";
        soundButton.setAttribute("aria-pressed", "false");
        form.append(betLabel, betInput, spinButton, soundButton);

        const status = makeElement("p", "casino-status");
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        status.setAttribute("aria-atomic", "true");

        const curator = makeElement("section", "casino-curator");
        curator.setAttribute("aria-label", "Conservateur");
        const avatar = makeElement("span", "casino-avatar", "🎩");
        avatar.setAttribute("aria-hidden", "true");
        curator.append(
            avatar,
            makeElement("p", "casino-curator-line", "La chance ouvre parfois une porte inattendue.")
        );

        const cards = makeElement("div", "casino-cards");
        cards.setAttribute("aria-live", "polite");
        cards.setAttribute("aria-label", "Cartes débloquées");

        const quiz = makeElement("section", "casino-quiz");
        quiz.append(
            makeElement("h3", "", "Vrai ou faux souvenir du futur ?"),
        );
        const quizQuestion = makeElement(
            "p",
            "casino-quiz-question",
            "Le Conservateur a préparé un défi."
        );
        quizQuestion.setAttribute("role", "status");
        quizQuestion.setAttribute("aria-live", "polite");
        quiz.append(quizQuestion);
        const quizStart = makeElement("button", "casino-button", "Proposer une affirmation");
        quizStart.type = "button";
        const answerButtons = makeElement("div", "casino-quiz-actions");
        const trueButton = makeElement("button", "casino-button", "Vrai");
        trueButton.type = "button";
        const falseButton = makeElement("button", "casino-button", "Faux");
        falseButton.type = "button";
        trueButton.disabled = true;
        falseButton.disabled = true;
        answerButtons.append(trueButton, falseButton);
        const quizStatus = makeElement("p", "casino-quiz-status");
        quizStatus.setAttribute("role", "status");
        quizStatus.setAttribute("aria-live", "polite");
        quiz.append(quizStart, answerButtons, quizStatus);

        const coinRain = makeElement("div", "casino-coin-rain");
        coinRain.setAttribute("aria-hidden", "true");
        root.append(
            heading,
            wallet,
            fragments,
            reelGroup,
            form,
            status,
            curator,
            cards,
            quiz,
            coinRain
        );

        let currentState = null;
        let gameConfig = null;
        let activeQuestion = null;
        let audioContext = null;

        function announce(message) {
            status.textContent = message;
        }

        function renderState(state) {
            if (!validateState(state)) {
                throw new Error("L’état reçu du serveur est incomplet.");
            }
            currentState = state;
            wallet.querySelector(".casino-token-count").textContent =
                new Intl.NumberFormat("fr-FR").format(state.tokens);
            fragments.textContent = `Fragments : ${state.fragments} / ${gameConfig?.fragments_per_card || 5}`;
            const maxBet = gameConfig?.max_bet || state.tokens;
            betInput.max = String(Math.min(state.tokens, maxBet));
            if (state.tokens > 0 && Number(betInput.value) > state.tokens) {
                betInput.value = String(state.tokens);
            }
            const empty = state.tokens < 1;
            betInput.disabled = empty;
            spinButton.disabled = empty;
            if (empty) {
                betInput.value = "";
                announce("Tu n’as plus de jetons. Explore le jeu pour en gagner.");
            }
        }

        function makeCoinRain() {
            coinRain.replaceChildren();
            for (let index = 0; index < 12; index += 1) {
                const coin = makeElement("span", "casino-coin", "🪙");
                coin.style.setProperty("--casino-coin-index", String(index));
                coinRain.append(coin);
            }
            root.classList.remove("casino-coin-rain-active");
            void root.offsetWidth;
            root.classList.add("casino-coin-rain-active");
        }

        function playSound() {
            if (soundButton.getAttribute("aria-pressed") !== "true") {
                return;
            }
            try {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                if (!AudioContext) {
                    return;
                }
                audioContext = audioContext || new AudioContext();
                const oscillator = audioContext.createOscillator();
                const volume = audioContext.createGain();
                oscillator.type = "sine";
                oscillator.frequency.setValueAtTime(460, audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(
                    740,
                    audioContext.currentTime + 0.16
                );
                volume.gain.setValueAtTime(0.055, audioContext.currentTime);
                volume.gain.exponentialRampToValueAtTime(
                    0.001,
                    audioContext.currentTime + 0.2
                );
                oscillator.connect(volume);
                volume.connect(audioContext.destination);
                oscillator.start();
                oscillator.stop(audioContext.currentTime + 0.21);
            } catch (error) {
                console.warn("Le son du tirage n’a pas pu être joué.", error);
            }
        }

        async function refreshState() {
            const state = await client.getState();
            renderState(state);
            return state;
        }

        async function reward(event, eventId) {
            const result = await client.reward(event, eventId);
            renderState(result.state);
            return result;
        }

        async function spin(mise = 1) {
            if (typeof mise !== "number" || !Number.isSafeInteger(mise) || mise < 1) {
                throw new Error("La mise doit être un nombre entier positif.");
            }
            return client.spin(mise);
        }

        async function unlockSecret() {
            const result = await client.unlockSecret();
            renderState(result.etat);
            if (result.secret_debloque) {
                announce("Jackpot secret ! La carte Souvenir effacé est débloquée.");
                makeCoinRain();
                displayCards(result.cartes_debloquees);
            } else {
                announce("Tu as déjà découvert la carte secrète.");
            }
            return result;
        }

        function displayCards(cardsToShow) {
            cards.replaceChildren();
            for (const cardData of cardsToShow) {
                const card = makeElement("article", "casino-card casino-card-reveal");
                const icon = makeElement("span", "casino-card-symbol", cardData.symbol || "🎴");
                icon.setAttribute("aria-hidden", "true");
                const rarity = makeElement(
                    "span",
                    `casino-rarity casino-rarity-${cardData.rarity}`,
                    rarityNames[cardData.rarity] || cardData.rarity
                );
                const name = makeElement("h3", "casino-card-name", cardData.name);
                const description = makeElement(
                    "p",
                    "casino-card-description",
                    `${cardData.year} · ${cardData.description}`
                );
                const levelLabel = makeElement("label", "casino-story-label", "Niveau du récit");
                const level = document.createElement("select");
                level.className = "casino-story-level";
                level.id = `casino-level-${id}-${cardData.id}`;
                levelLabel.htmlFor = level.id;
                for (const [value, label] of [
                    ["enfant", "Enfant"],
                    ["adulte", "Adulte"],
                    ["expert", "Expert"]
                ]) {
                    const option = document.createElement("option");
                    option.value = value;
                    option.textContent = label;
                    level.append(option);
                }
                const storyButton = makeElement("button", "casino-button", "Raconter cette carte");
                storyButton.type = "button";
                const story = makeElement("p", "casino-story");
                story.setAttribute("aria-live", "polite");
                storyButton.addEventListener("click", async () => {
                    storyButton.disabled = true;
                    story.textContent = "Le Conservateur prépare son récit…";
                    try {
                        const result = await client.story(cardData.id, level.value);
                        story.textContent = `${result.mode === "ia" ? "Conservateur IA" : "Conservateur local"} : ${result.texte}`;
                    } catch (error) {
                        story.textContent = error.message;
                    } finally {
                        storyButton.disabled = false;
                    }
                });
                card.append(icon, rarity, name, description, levelLabel, level, storyButton, story);
                cards.append(card);
            }
        }

        async function startQuiz() {
            quizStart.disabled = true;
            quizStatus.textContent = "Le Conservateur cherche dans les archives…";
            trueButton.disabled = true;
            falseButton.disabled = true;
            try {
                const result = await client.askQuestion();
                activeQuestion = result.question_id;
                quizQuestion.textContent = result.affirmation;
                quizStatus.textContent = result.mode === "ia"
                    ? "L’affirmation a été préparée par le Conservateur IA."
                    : "L’affirmation vient des archives locales.";
                trueButton.disabled = false;
                falseButton.disabled = false;
            } catch (error) {
                quizStatus.textContent = error.message;
            } finally {
                quizStart.disabled = false;
            }
        }

        async function answerQuiz(answer) {
            if (!activeQuestion) {
                quizStatus.textContent = "Demande d’abord une affirmation au Conservateur.";
                return;
            }
            trueButton.disabled = true;
            falseButton.disabled = true;
            try {
                const result = await client.answerQuestion(activeQuestion, answer);
                activeQuestion = null;
                renderState(result.etat);
                quizStatus.textContent = `${result.correcte ? "Bonne réponse !" : "Ce n’est pas ça."} ${result.explication} ${result.recompense ? `+${result.recompense} jetons.` : ""}`;
            } catch (error) {
                quizStatus.textContent = error.message;
                trueButton.disabled = false;
                falseButton.disabled = false;
            }
        }

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (!form.reportValidity()) {
                return;
            }
            const mise = Number(betInput.value);
            if (!Number.isSafeInteger(mise) || mise < 1 || (currentState && mise > currentState.tokens)) {
                betInput.setCustomValidity("La mise doit être un entier inférieur ou égal au solde.");
                betInput.reportValidity();
                return;
            }
            betInput.setCustomValidity("");
            betInput.disabled = true;
            spinButton.disabled = true;
            form.setAttribute("aria-busy", "true");
            announce("Les rouleaux tournent…");
            cards.replaceChildren();
            playSound();

            const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            const symbols = gameConfig?.symbols?.map((item) => item.symbol) || ["7️⃣", "💎", "⭐", "🔔", "🍒", "BAR"];
            const animation = reducedMotion ? null : window.setInterval(() => {
                for (const reel of reels) {
                    reel.textContent = symbols[Math.floor(Math.random() * symbols.length)];
                }
            }, 85);
            try {
                const result = await spin(mise);
                if (animation !== null) {
                    await new Promise((resolve) => window.setTimeout(resolve, 650));
                }
                for (let index = 0; index < reels.length; index += 1) {
                    reels[index].textContent = result.rouleaux[index].symbol;
                }
                renderState(result.etat);
                const justUnlocked = result.cartes_debloquees || [];
                displayCards(justUnlocked);
                if (result.secret_debloque) {
                    makeCoinRain();
                    curator.querySelector(".casino-curator-line").textContent =
                        "Trois sept ! La carte secrète rejoint les archives.";
                } else if (result.gain > 0) {
                    curator.querySelector(".casino-curator-line").textContent =
                        "Un alignement parfait ! Cette réussite est à toi.";
                } else {
                    curator.querySelector(".casino-curator-line").textContent =
                        "Un fragment de plus : cinq fragments forment une carte.";
                }
                announce(
                    result.gain > 0
                        ? `Tu gagnes ${result.gain} jetons et débloques ${justUnlocked.length} ${justUnlocked.length > 1 ? "cartes" : "carte"}.`
                        : `Pas d’alignement : un fragment gagné. Solde : ${result.etat.tokens} jetons.`
                );
            } catch (error) {
                announce(error.message);
                try {
                    renderState(await client.getState());
                } catch (_stateError) {
                    // L’erreur de tirage reste affichée si le serveur est indisponible.
                }
            } finally {
                if (animation !== null) {
                    window.clearInterval(animation);
                }
                form.setAttribute("aria-busy", "false");
                if (currentState) {
                    const unavailable = currentState.tokens < 1;
                    betInput.disabled = unavailable;
                    spinButton.disabled = unavailable;
                }
            }
        });

        betInput.addEventListener("input", () => betInput.setCustomValidity(""));
        soundButton.addEventListener("click", () => {
            const enabled = soundButton.getAttribute("aria-pressed") !== "true";
            soundButton.setAttribute("aria-pressed", String(enabled));
            soundButton.textContent = enabled ? "Son activé" : "Son désactivé";
            if (enabled) {
                playSound();
            }
        });
        quizStart.addEventListener("click", startQuiz);
        trueButton.addEventListener("click", () => answerQuiz(true));
        falseButton.addEventListener("click", () => answerQuiz(false));

        const widget = {
            root,
            client,
            spin,
            getState: refreshState,
            reward,
            ready: Promise.all([client.getConfig(), client.getState()]).then(([config, state]) => {
                gameConfig = config;
                renderState(state);
                return state;
            }).catch((error) => {
                announce(error.message);
                throw error;
            }),
            unlockSecret
        };
        widget.ready.catch(() => {});
        activeWidgets.add(widget);
        return widget;
    }

    document.addEventListener("keydown", async (event) => {
        if (event.key === konamiCode[konamiPosition]) {
            konamiPosition += 1;
            if (konamiPosition === konamiCode.length) {
                konamiPosition = 0;
                const widget = Array.from(activeWidgets).pop();
                if (widget) {
                    try {
                        await widget.unlockSecret();
                    } catch (error) {
                        widget.root.querySelector(".casino-status").textContent = error.message;
                    }
                }
            }
            return;
        }
        konamiPosition = event.key === konamiCode[0] ? 1 : 0;
    });

    const api = {
        configure(options = {}) {
            defaultClient = createClient(options);
            return api;
        },
        mount,
        async spin(mise = 1) {
            if (!defaultClient) {
                throw new Error("Configure CasinoWidget ou monte-le avant de lancer un tirage.");
            }
            return defaultClient.spin(mise);
        },
        async getState() {
            if (!defaultClient) {
                throw new Error("Configure CasinoWidget ou monte-le avant de lire l’état.");
            }
            return defaultClient.getState();
        },
        async reward(event, eventId) {
            if (!defaultClient) {
                throw new Error("Configure CasinoWidget ou monte-le avant de créditer une récompense.");
            }
            return defaultClient.reward(event, eventId);
        }
    };

    window.CasinoWidget = api;
})();
