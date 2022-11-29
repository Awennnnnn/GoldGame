"use strict";

document.addEventListener("DOMContentLoaded", function(_e) {

    // socket ouverte vers le client
    var sock = io.connect();

    // utilisateur courant
    var currentUser = null;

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

    //définition du canva
    var canvas = document.getElementById("cvs");
    var ctx = canvas.getContext("2d");
    const WIDTH = canvas.width = window.innerWidth;
    const HEIGHT = canvas.height = window.innerHeight;
    var elements = [];

    function draw() {
        let x, y, width, height, path;
        // first button
        x = 20;
        y = 20;
        width = 100;
        height = 20;
        path = new Path2D();
        path.rect(x, y, WIDTH, HEIGHT);
        elements.push(path);
    }

    function canvasClicked(e) {
        let button;
        for (var a = 0; a < buttons.length; a++) {
            button = buttons[a];
            if (context.isPointInPath(button, e.offsetX, e.offsetY)) {
                console.log("button " + (a + 1) + " clicked");
            }
        }
    }

    // réception du message de bienvenue
    sock.on("bienvenue", function(liste) {
        if (currentUser) {
            console.log("start");
            // retirer tout l'affichage précédent
            // on change l'affichage du bouton
            document.getElementById("btnConnecter").value = "Se connecter";
            document.getElementById("btnConnecter").disabled = false;
            // on vide les zones de saisie
            //document.getElementById("login").innerHTML = currentUser;
            document.getElementById("radio2").checked = true;

        }
    });
    // réception d'une erreur de connexion
    sock.on("erreur-connexion", function(msg) {
        alert(msg);
        document.getElementById("btnConnecter").value = "Se connecter";
        document.getElementById("btnConnecter").disabled = false;
    });


    // réception de la mise à jour d'une liste
    sock.on("liste", function(liste) {
        if (currentUser) {
            afficherListe(liste);
        }
    });

    // réception d'un défi
    sock.on("goldgame", function(adversaire) {
        // petit effet spécial (class "buzz" à ajouter pour faire vibrer l'affichage)
        console.log("caca");
        document.getElementById("content").classList.add("buzz");
        setTimeout(function() {
            document.getElementById("content").classList.remove("buzz");
        }, 500);

        var btnRepondre = document.createElement("button");
        btnRepondre.innerHTML = "lui répondre";
        btnRepondre.addEventListener("click", function() { initierDefi(adversaire); });
        var p = document.createElement("p");
        p.classList.add("chifoumi");
        p.innerHTML = getLocalTime(new Date()) +
            " - [chifoumi] : " + adversaire + " te défie à Rock-Paper-Scissors-Lizard-Spock ";
        p.appendChild(btnRepondre);
        document.querySelector("#content main").appendChild(p);
    });

    // gestion des déconnexions de la socket --> retour à l'accueil
    sock.on("disconnect", function(reason) {
        console.log("socket déconnectée : " + reason);
        currentUser = null;
        document.getElementById("radio1").checked = true;
        document.getElementById("pseudo").focus();
    });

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
        sock.emit("goldgame", user);
    }




    function getLocalTime(date) {
        return (new Date(date)).toLocaleString('fr-FR', { timeZone: 'Europe/Paris' }).substring(11);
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
        document.querySelector("#content aside").innerHTML =
            users.map(u => "<p data-score='" + newList[u] + "'>" + u + "</p>").join("");
    }





    /**
     *  Envoi d'un message :
     *      - Récupération du message dans la zone de saisie.
     *      - Identification des cas spéciaux : @pseudo ... ou /chifoumi @pseudo :choix:
     *      - Envoi au serveur via la socket
     */



    function initierDefi(adversaire) {
        document.getElementById("monMessage").value = "/chifoumi @" + adversaire + " :";
        document.getElementById("monMessage").focus();
        completion.reset();
    }


    /**
     *  Quitter le chat et revenir à la page d'accueil.
     */
    function quitter() {
        if (confirm("Quitter le chat ?")) {
            currentUser = null;
            sock.emit("logout");
            document.getElementById("radio1").checked = true;
        }
    };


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


    /**
     *  Mapping des boutons de l'interface avec des fonctions du client.
     */
    document.getElementById("btnConnecter").addEventListener("click", connect);
    document.getElementById("btnQuitter").addEventListener("click", quitter);



    /**
     *  Ecouteurs clavier
     */
    document.getElementById("pseudo").addEventListener("keydown", function(e) {
        if (e.keyCode == 13) // touche entrée
            connect();
    });

    // Au démarrage : force l'affichage de l'écran de connexion
    document.getElementById("radio1").checked = true;
    document.getElementById("pseudo").focus();

});
