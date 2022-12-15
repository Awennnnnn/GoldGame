"use strict";

document.addEventListener("DOMContentLoaded", function(_e) {

    // socket ouverte vers le client
    var sock = io.connect();

    // utilisateur courant
    var currentUser = null;

    var inGame = false;

    var idGame;
    // tous les utilisateurs (utile pour la complétion)
    var users = [];

    // tous les caractères spéciaux (utile pour les remplacements et la complétion)
    var specialChars = {
        ":paper:": "&#128220;",
        ":rock:": "&#129704;",
        ":scissors:": "&#9988;",
        ":lizard:": "&#128013;",
        ":spock:": "&#128406;",
        ":smile:": "&#128578;",
        ":sad:": "&#128577;",
        ":laugh:": "&#128512;",
        ":wink:": "&#128521;",
        ":love:": "&#129392;",
        ":coeur:": "&#10084;",
        ":bisou:": "&#128536;",
        ":peur:": "&#128561;",
        ":whoa:": "&#128562;",
        ":mask:" : "&#128567;"
    }
    var board = null;
    var scores = null;
    /**
        *  Réception d'un message de bienvenue
    **/
    sock.on("bienvenue", function(liste) {
        if (currentUser) {
            console.log("Bienvenue " + currentUser);
            // on change l'affichage du bouton
            document.getElementById("btnConnecter").value = "Se connecter";
            document.getElementById("btnConnecter").disabled = false;

            // on vide les zones de saisie
            document.querySelector("#content main").innerHTML = "";
            document.querySelector("#content2 main").innerHTML = "";
            document.getElementById("monMessage").value = "";
            document.getElementById("login").innerHTML = currentUser;
            document.getElementById("radio2").checked = true;

            document.getElementById("monMessage").focus();
            afficherListe(liste);
        }
    });
    //réception du socket de fin de jeu lorsqu'il n'y a plus de joueur

    // réception d'une erreur de connexion
    sock.on("erreur-connexion", function(msg) {
        alert(msg);
        document.getElementById("btnConnecter").value = "Se connecter";
        document.getElementById("btnConnecter").disabled = false;
    });

    // réception d'un message classique
    sock.on("message", function(msg) {
        if (currentUser) {
            afficherMessage(msg);
        }
    });

    // réception de la mise à jour d'une liste
    sock.on("liste", function(liste) {
        if (currentUser) {
            afficherListe(liste);
        }
    });
    sock.on("board", function(data) {
        board = board;

    });
    // réception d'un défi
    let endTurn = 0 ;
    /**
        *  Réception d'un sock Goldgame
        *  On recoit ainsi les informations de la partie
        *  On affiche le plateau de jeu
        *  On affiche les scores
        *  On rajoute les listeners sur les cartes
        *
    **/
    sock.on("goldgame", function(liste) {
        // petit effet spécial (class "buzz" à ajouter pour faire vibrer l'affichage)
        inGame = true;

        document.getElementById("radio3").checked = true;
        document.getElementById("content2").classList.add("buzz");
        document.getElementById("loginInGame").innerHTML = currentUser;
        resetCards();
        setMessages();
        setTimeout(function() {
            document.getElementById("content2").classList.remove("buzz");
        }, 500);
        document.querySelector("#content2 main").innerHTML = "";
        idGame = liste.idGame;
        afficherListe(liste);
        addListeners();
        scores = liste.scores;

    });


    // gestion des déconnexions de la socket --> retour à l'accueil
    sock.on("disconnect", function(reason) {
        inGame = false;
        currentUser = null;
        document.getElementById("radio1").checked = true;
        document.getElementById("pseudo").focus();

        setMessages();
    });
    let firstCard = null;
    /**
        *  Réception d'un sock showCard
        *  On recoit ainsi les informations de la carte a afficher
        *  On affiche la carte
        *  Si c'est la seconde carte et qu'on est le joueur ayant réalisé le tour
        *  Alors on affiche le bouton nextTurn
    **/
    sock.on("showCard", function (data) {
        console.log("SHOWCARD")
        console.log("CHOICE NB : " + data.choice)
        let id = data.x*10 + data.y;
        let cardHTML = document.getElementById(id);
        switch (data.choice) {
            case 0:
                cardHTML.innerHTML = "<img src=\"./" + data.img + "\">" ;
                if(data.player == currentUser) {
                    firstCard = id ;
                    choice = 1;
                }
                break;
            case 1:
                cardHTML.innerHTML = "<img src=\"./" + data.img + "\">" ;
                if(data.player == currentUser) {
                    choice = 0;
                    showNextTurnButton(data.result,firstCard,id) ;
                    firstCard = null ;
                }

        }
        console.log("SHOWCARD END")
    }) ;
    function setMessages () {
        if (!inGame) {
            let msgText = document.getElementsByClassName("inputmsg")[1];
            msgText.id = " ";
            let msgText2 = document.getElementsByClassName("inputmsg")[0];
            msgText2.id = "monMessage";
            document.getElementById("table").style.display = "none";
        } else {
            let msgText = document.getElementsByClassName("inputmsg")[0];
            msgText.removeAttribute("id");
            let msgText2 = document.getElementsByClassName("inputmsg")[1];
            msgText2.setAttribute("id", "monMessage");
            document.getElementById("table").style.display = "block";
        }
        document.getElementById("monMessage").focus();
    }

    /**
     *  Connexion de l'utilisateur au chat.
     */
    function connect() {
        // recupération du pseudo
        var user = document.getElementById("pseudo").value.trim();
        if (! user) return;
        currentUser = user;
        // ouverture de la connexion
        sock.emit("login", user);
        document.getElementById("btnConnecter").value = "En attente...";
        document.getElementById("btnConnecter").disabled = true;
    }

    function start () {
        sock.emit("goldgame");
    }

    /**
     *  Affichage de la liste de joueurs.
     */
    function afficherListe(newList) {
        // liste des joueurs
        users = Object.keys(newList);
        // tri des joueurs en fonction de leur classement
        users.sort(function(u1, u2) { return newList[u2] - newList[u1]; });
        // affichage en utilisant l'attribut personnalisé data-score
        if (inGame) {
            document.querySelector("#content2 aside").innerHTML =
                users.map(u => "<p data-score='" + newList[u] + "'>" + u + "</p>").join("");
        }
        else {
            document.querySelector("#content aside").innerHTML =
                users.map(u => "<p data-score='" + newList[u] + "'>" + u + "</p>").join("");
        }
    }

    /**
     *  Affichage des messages
     *  @param  object  msg    { from: auteur, text: texte du message, date: horodatage (ms) }
     */
    function afficherMessage(msg) {
        // si réception du message alors que l'on est déconnecté du service
        if (!currentUser) return;
        var bcMessages;
        // affichage des nouveaux messages
        if (inGame) {
            bcMessages = document.querySelector("#content2 main");
        } else {
            bcMessages = document.querySelector("#content main");
        }
        // identification de la classe à appliquer pour l'affichage
        var classe = "";

        // cas des messages privés
        if (msg.from != null && msg.to != null && msg.from != 0) {
            classe = "mp";
            if (msg.from == currentUser) {
                msg.from += " [privé @" + msg.to + "]";
            }
            else {
                msg.from += " [privé]"
            }
        }

        // cas des messages ayant une origine spécifique (soi-même ou le serveur)
        if (msg.from == currentUser) {
            classe = "moi";
        }
        else if (msg.from == null) {
            classe = "system";
            msg.from = "[admin]";
        }

        // affichage de la date format ISO pour avoir les HH:MM:SS finales qu'on extrait ensuite
        var date = getLocalTime(msg.date);
        // remplacement des caractères spéciaux par des émoji
        msg.text = traiterTexte(msg.text);
        // affichage du message
        bcMessages.innerHTML += "<p class='" + classe + "'>" + date + " - " + msg.from + " : " + msg.text + "</p>";
        // scroll pour que le texte ajouté soit visible à l'écran
        document.querySelector("main > p:last-child").scrollIntoView();
    };

    function getLocalTime(date) {
        return (new Date(date)).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' }).substring(11);
    }

    // traitement des emojis
    function traiterTexte(txt) {
        // remplacement de quelques smileys par les :commandes: correspondantes
        txt = txt.replace(/:[-]?\)/g,':smile:');
        txt = txt.replace(/:[-]?[Dd]/g,':laugh:');
        txt = txt.replace(/;[-]?\)/g,':wink:');
        txt = txt.replace(/:[-]?[oO]/g,':whoa:');
        txt = txt.replace(/:[-]?\*/g,':bisou:');
        txt = txt.replace(/<3/g,':coeur:');
        // remplacement des :commandes: par leur caractère spécial associé
        for (let sp in specialChars) {
            txt = txt.replace(new RegExp(sp, "gi"), specialChars[sp]);
        }
        return txt;
    }

    /**
     *  Envoi d'un message :
     *      - Récupération du message dans la zone de saisie.
     *      - Identification des cas spéciaux : @pseudo ... ou /chifoumi @pseudo :choix:
     *      - Envoi au serveur via la socket
     */
    function envoyer() {
        var msg = document.getElementById("monMessage").value.trim();
        if (!msg) {
            return;
        }
        // Cas des messages privés
        var to = null;
        if (msg.startsWith("@")) {
            var i = msg.indexOf(" ");
            to = msg.substring(1, i);
            msg = msg.substring(i);
        }

        sock.emit("message", { to: to, text: msg });

        // enregistrement de la commande dans l'historique
        historique.ajouter();
        // effacement de la zone de saisie
        document.getElementById("monMessage").value = "";
    }

    /**
     *  Quitter le chat et revenir à la page d'accueil.
     */
    function quitter() {
        if (confirm("Quitter le chat ?")) {
            currentUser = null;
            sock.emit("logout");
            document.getElementById("radio1").checked = true;
            inGame = false;
            setMessages();

        }
    };

    /**
     * Quitter la partie
     */
    function leaveGame() {
        if (confirm("Quitter la partie ?")) {
            sock.emit("leavegame", {gameID: idGame});
            inGame = false;
            console.log("id de la partie : " + idGame);
            console.log ("leavegame");
            document.getElementById("radio2").checked = true;
            setMessages();
        }
    }


    // Objet singleton gérant l'auto-complétion
    var completion = {
        // le texte de base que l'on souhaite compléter
        text: null,
        // l'indice de la proposition courant de complétion
        index: -1,
        // la liste des propositions de complétion
        props: [],
        // remise à zéro
        reset: function() {
            this.text = null;
            this.index = -1;
        },
        // calcul de la proposition suivante et affichage à l'emplacement choisi
        next: function() {
            if (this.text === null) {
                this.text = document.getElementById("monMessage").value;
                this.props = this.calculePropositions();
                this.text = this.text.substring(0, this.text.lastIndexOf(":"));
                this.index = -1;
                if (this.props.length == 0) {
                    this.text = null;
                    return;
                }
            }
            this.index = (this.index + 1) % this.props.length;
            document.getElementById("monMessage").value = this.text + this.props[this.index];
        },
        // calcul des propositions de compétion
        calculePropositions: function() {
            var i = this.text.lastIndexOf(":");
            if (i >= 0) {
                var prefixe = this.text.substr(i);
                return Object.keys(specialChars).filter(e => e.startsWith(prefixe));
            }
            return [];
        }
    };

    // Objet singleton gérant l'historique des commandes saisies
    var historique = {
        // contenu de l'historique
        content: [],
        // indice courant lors du parcours
        index: -1,
        // sauvegarde de la saisie en cour
        currentInput: "",

        precedent: function() {
            if (this.index >= this.content.length - 1) {
                return;
            }
            // sauvegarde de la saisie en cours
            if (this.index == -1) {
                this.currentInput = document.getElementById("monMessage").value;
            }
            this.index++;
            document.getElementById("monMessage").value = this.content[this.index];
            completion.reset();
        },
        suivant: function() {
            if (this.index == -1){
                return;
            }
            this.index--;
            if (this.index == -1) {
                document.getElementById("monMessage").value = this.currentInput;
            }
            else{
                document.getElementById("monMessage").value = this.content[this.index];
            }
            completion.reset();
        },
        ajouter: function() {
            this.content.splice(0, 0, document.getElementById("monMessage").value);
            this.index = -1;
        }
    }

    /**
     *  Mapping des boutons de l'interface avec des fonctions du client.
     */
    document.getElementById("btnConnecter").addEventListener("click", connect);
    document.getElementsByClassName("btnEnvoyer")[0].addEventListener("click", envoyer);
    document.getElementsByClassName("btnEnvoyer")[1].addEventListener("click", envoyer);
    document.getElementById("btnStart").addEventListener("click", start);
    document.getElementsByClassName("btnQuitter")[0].addEventListener("click", quitter);
    document.getElementsByClassName("btnQuitter")[1].addEventListener("click", leaveGame);



    /**
     *  Ecouteurs clavier
     */
    document.getElementById("pseudo").addEventListener("keydown", function(e) {
        if (e.keyCode == 13) // touche entrée
            connect();
    });

    function actionClavier(e) {
        switch (e.which) {
            case 9 : // tabulation
                e.preventDefault();     // empêche de perdre le focus
                completion.next();
                break;
            case 38 :   // fleche haut
                e.preventDefault();     // empêche de faire revenir le curseur au début du texte
                historique.precedent();
                break;
            case 40 :   // fleche bas
                e.preventDefault();     // par principe
                historique.suivant();
                break;
            case 13 :   // touche entrée
                envoyer();
            default:
                completion.reset();
        }
    }

    document.getElementsByClassName("inputmsg")[0].addEventListener("keydown", actionClavier);
    document.getElementsByClassName("inputmsg")[1].addEventListener("keydown", actionClavier);

    // Au démarrage : force l'affichage de l'écran de connexion
    document.getElementById("radio1").checked = true;
    document.getElementById("pseudo").focus();
    var ressave = 0 ;
    var firstCardSave = 0;
    var secondCardSave = 0;

    /**
        *  Fonction de gestion des événements
        *  On créer tous les listeners des cartes
        *  Ainsi que le listener du bouton nextTurn
    **/
    function addListeners() {
        console.log("addListeners");
        for(var j = 0 ; j < 8 ; j++) {
            for(var i = 0 ; i < 8 ; i++) {
                let id = j*10 + i;
                document.getElementById("" + id).addEventListener("click", function() {
                    clicked(id);
                });
            }
        }
        let btn = document.getElementById("nextTurn");
        btn.addEventListener("click", function() {
            btn.style.display = "none" ;
            endTurn = 0 ;
            console.log("CLICKED NEXT TURN");
            switchRes(ressave,firstCardSave,secondCardSave);
            sock.emit("nextTurn", {firstCard : firstCardSave, secondCard : secondCardSave, result: ressave, player : currentUser, gameID: idGame});
        });
    }
    let choice = 0 ;
    /**
        *  Fonction de gestion du click sur une carte
        *  on envoie un socket avec la carte cliquée
        *  ainsi que le joueur qui a cliqué et s'il s'agit de son premier ou second choix
        *
    **/
    function clicked(id) {
        if(endTurn==1){
            return;
        }
        let x = Math.floor(id/10);
        let y = id%10;
        console.log("clicked : ", x, y,"choice : ", choice);
        sock.emit("choice", {player : currentUser ,carteX: x, carteY: y, gameID: idGame, choice: choice});
    }
    function resetCards() {
        for(var j = 0 ; j < 8 ; j++) {
            for(var i = 0 ; i < 8 ; i++) {
                let id = j * 10 + i;
                document.getElementById("" + id).innerHTML = "<img src=\"./img/carteGold.png\" alt=\"carteGold\">";
            }
        }
    }
    /**
        *  Fonction de gestion de l'affichage des cartes en fin de tour
        *  On retourne ou retire les cartes suivant le resultat de la comparaison
        *  des deux cartes choisies
    **/
    function switchRes(result, firstCard,secondCard) {
        console.log("swoitchresult : ", result);
        switch(result) {
            case -4 :
                document.getElementById(firstCard).innerHTML = "";
                document.getElementById(firstCard).removeEventListener("click", function() { clicked(data.firstCard); });
                document.getElementById(secondCard).innerHTML = "";
                document.getElementById(secondCard).removeEventListener("click", function() { clicked(data.firstCard); });
                break;
            case -1:
                document.getElementById(firstCard).innerHTML = "";
                document.getElementById(firstCard).removeEventListener("click", function() { clicked(data.firstCard); });
                document.getElementById(secondCard).innerHTML = "<img src=\"./img/carteGold.png\" alt=\"carteGold\">";
                break;
            case -2:
                document.getElementById(secondCard).innerHTML = "";
                document.getElementById(secondCard).removeEventListener("click", function() { clicked(data.firstCard); });
                document.getElementById(firstCard).innerHTML = "<img src=\"./img/carteGold.png\" alt=\"carteGold\">";
                break ;
            case 0 :
                document.getElementById(firstCard).innerHTML = "<img src=\"./img/carteGold.png\" alt=\"carteGold\">";
                document.getElementById(secondCard).innerHTML = "<img src=\"./img/carteGold.png\" alt=\"carteGold\">";
                break ;
            case -3 :
                document.getElementById(firstCard).innerHTML = "<img src=\"./img/carteGold.png\" alt=\"carteGold\">";
                document.getElementById(secondCard).innerHTML = "<img src=\"./img/carteGold.png\" alt=\"carteGold\">";
                break ;
            default :
                document.getElementById(firstCard).innerHTML = "";
                document.getElementById(firstCard).removeEventListener("click", function() { clicked(data.firstCard); });
                document.getElementById(secondCard).innerHTML = "";
                document.getElementById(secondCard).removeEventListener("click", function() { clicked(data.firstCard); });
                break;
        }
    }

    /**
        *  Fonction de gestion de l'affichage du bouton nextTurn
        *  On affiche le bouton lorsque le joueur a cliqué sur deux cartes
        *  On cache le bouton lorsque le joueur a cliqué sur le bouton nextTurn
        *  emmission d'un socket pour prévenir les autres joueurs de ce changement de tour
    **/
    function showNextTurnButton(result,firstCard,secondCard) {
        console.log("showNextTurnButton : ", result);
        console.log("firstCard : ", firstCard);
        console.log("secondCard : ", secondCard);
        ressave = result ;
        firstCardSave = firstCard ;
        secondCardSave = secondCard ;
        let btn = document.getElementById("nextTurn");
        btn.style.display = "block";
        console.log("SHOWNEXTTURNBUTTON END");
    }
    /**
        *  Réception d'un socket de la part du serveur
        *  indiquant qu'un autre joueur a complété son tour et appuyé sur le bouton nextTurn
        *  on réalise la fonction switchres pour retirer ou retourner les cartes selectionnées par le joueur
    **/
    sock.on("nextTurn", function(data) {
        if(data.player == currentUser) {
            return;
        }
        console.log("received nextTurn", data);
        switchRes(data.result,data.firstCard,data.secondCard);
    });

});

