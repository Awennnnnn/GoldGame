// Chargement des modules
const express = require('express');
const app = express();
const http = require('http');
const server = app.listen(8080, function() {
    console.log("C'est parti ! En attente de connexion sur le port 8080... Aller");
});

// Ecoute sur les websockets
const { Server } = require("socket.io");
const io = new Server(server);

// Configuration d'express pour utiliser le répertoire "public"
app.use(express.static('public'));
// set up to
app.get('/', function(req, res) {
    res.sendFile(__dirname + '/public/lobby.html');
});


/***************************************************************
 *           Gestion des clients et des connexions
 ***************************************************************/

var clients = {};       // { id -> socket, ... }
var players = {};        // { id -> inGameValue, ... }

/***************************************************************
 *              Gestion des défis Chi-Fou-Mi
 ***************************************************************/
const goldgame = require("./goldGame.js");


/**
 *  Supprime les infos associées à l'utilisateur passé en paramètre.
 *  @param  string  id  l'identifiant de l'utilisateur à effacer
 */
function supprimer(id) {
    delete clients[id];
    delete players[id];
    goldgame.supprimer(id);
}

function ajouter(id) {
    players[id] = false;
    goldgame.ajouter(id);
}

// Quand un client se connecte, on le note dans la console
io.on('connection', function (socket) {

    // message de debug
    console.log("Un client s'est connecté");
    var currentID = null;

    /**
     *  Doit être la première action après la connexion.
     *  @param  id  string  l'identifiant saisi par le client
     */
    socket.on("login", function(id) {
        // si le pseudo est déjà utilisé, on lui envoie l'erreur
        if (clients[id]) {
            socket.emit("erreur-connexion", "Le pseudo est déjà pris.");
            return;
        }
        // sinon on récupère son ID

        currentID = id;
        // initialisation
        clients[id] = socket;
        ajouter(currentID);
        // log
        console.log("Nouvel utilisateur : " + currentID);
        // scores
        var scores = JSON.parse(goldgame.scoresJSON());
        // envoi d'un message de bienvenue à ce client
        socket.emit("bienvenue", scores);
        // envoi aux autres clients
        socket.broadcast.emit("message", { from: null, to: null, text: currentID + " a rejoint le lobby", date: Date.now() });
        // envoi de la nouvelle liste à tous les clients connectés
        io.emit("liste", scores);
    });


    /**
     *  Réception d'un message et transmission à tous.
     *  @param  msg     Object  le message à transférer à tous
     */
    socket.on("message", function(msg) {
        console.log("Reçu message");
        // si message privé, envoi seulement au destinataire
        if (msg.to != null) {
            if (clients[msg.to] !== undefined) {
                console.log("message a " + msg.to);
                clients[msg.to].emit("message", { from: currentID, to: msg.to, text: msg.text, date: Date.now() });
                if (currentID != msg.to) {
                    socket.emit("message", { from: currentID, to: msg.to, text: msg.text, date: Date.now() });
                }
            }
            else {
                socket.emit("message", { from: null, to: currentID, text: "Utilisateur " + msg.to + " inconnu", date: Date.now() });
            }
        }
        // sinon, envoi à tous les gens connectés
        else {
            io.sockets.emit("message", { from: currentID, to: null, text: msg.text, date: Date.now() });
        }
    });


    /**
     *  Réception d'une demande de défi
     */
    let goldGame ;
    socket.on("goldgame", function(data) {
        var res = goldgame.startGame();
        var scores = JSON.parse(goldgame.scoresJSON());
        switch (res.status) {
            case -1 :
                socket.emit("message", { from: null, to: currentID, text: "Aucun autre joueur n'est disponible pour le moment", date: Date.now() });
                break;
            case 0:
                Object.keys(players).forEach(key => {
                    console.log(key, players[key]);
                    if (players[key] == false) {
                        players[key] = true;
                        clients[key].emit("goldgame", {date: Date.now() });
                        clients[key].emit("message", { from: null, to: null, text: "Début du jeu", date: Date.now(), status: 0 });
                        clients[key].emit("liste", scores);
                    }
                });

                break;
            //
        }
    });

    socket.on("choice", function(data) {
        goldGame = goldgame.update();
        let res = goldgame.turn(data.player, data.carteX, data.carteY);
        switch (res) {
            case 0:
                console.log("First choice");
                io.emit("showCard", {x: data.carteX, y: data.carteY, img: goldGame.board.getCardImg(data.carteX, data.carteY), secondChoice: false});
                return 0;
            case -10 :
                socket.emit("message", { from: null, to: data.player, text: "C'est pas à vous de jouer", date: Date.now() });
                break;
            default:
                console.log("Second choice");
                io.emit("showCard", {x: data.carteX, y: data.carteY, img: goldGame.board.getCardImg(data.carteX, data.carteY), secondChoice: true});
                io.emit("endturn", res);
        }
    });
    socket.on("nextTurn", function(data) {
        io.emit("nextTurn");
    });

    /*function startGame() {
        init = goldgame.startGame();
        console.log(init) ;
        console.log(clients);
        io.emit("board", init);
        switch (init.status) {
            case -1 :
                socket.emit("message", { from: null, to: currentID, text: "Aucun autre joueur n'est disponible pour le moment", date: Date.now() });
                break;
            case 0:
                io.emit("message", { from: null, to: null, text: "Début du jeu", date: Date.now() });
                console.log('y a assez de joueur');
                io.emit("goldgame", {date: Date.now() });
                io.emit("liste", scores);
                game() ;
        }
    }
    async function game() {
        for (let i = 0; i < 3; i++) {
            console.log("teampseudo : " + init.teams[i].pseudo);
            if (init.teams[i].pseudo == "neutre") {
                continue;
            }
            await asyncTurn(init.teams[i].pseudo,i) ;
            endTurn();
            console.log("fin du tour");
            i++;
        }
        console.log("fin du jeu");
    }
    function asyncTurn(pseudo,turnnb) {
        return new Promise(function(resolve,reject) {
            console.log("tour de " + pseudo);
            io.emit("turn", {player: pseudo, nb: turnnb});
            console.log("after emit") ;
            socket.on("choice", function (data) {
                console.log("choice");
                resolve(data) ;
            });
            setTimeout(reject,10000);
        }).then(
            function(data){
                console.log("resolve");
                console.log(data);
                init.board = goldgame.turn(init.board, data.player, init.teams, data.carteX, data.carteY);
            }
        ).catch(
            function(data) {
                console.log("reject");
                console.log(data);
            });

    }
    function endTurn() {
        io.emit("endTurn", {newBoard: init.board});
    }
    /**
     *  Gestion des déconnexions
     */

    // fermeture
    socket.on("logout", function() {
        // si client était identifié (devrait toujours être le cas)
        if (currentID) {
            console.log("Sortie de l'utilisateur " + currentID);
            // envoi de l'information de déconnexion
            socket.broadcast.emit("message",
                { from: null, to: null, text: currentID + " a quitté la partie", date: Date.now() } );
            // suppression de l'entrée
            supprimer(currentID);
            // désinscription du client
            currentID = null;
            // envoi de la nouvelle liste pour mise à jour
            socket.broadcast.emit("liste", JSON.parse(goldgame.scoresJSON()));
        }
    });

    socket.on("leavegame", function() {
        players[currentID] = false;
        var res = goldgame.endGame(currentID);


    });

    // déconnexion de la socket
    socket.on("disconnect", function(reason) {
        // si client était identifié
        if (currentID) {
            // envoi de l'information de déconnexion
            socket.broadcast.emit("message",
                { from: null, to: null, text: currentID + " vient de se déconnecter du jeu", date: Date.now() } );
            // suppression de l'entrée
            supprimer(currentID);
            // désinscription du client
            currentID = null;
            // envoi de la nouvelle liste pour mise à jour
            socket.broadcast.emit("liste", JSON.parse(goldgame.scoresJSON()));
        }
        console.log("Client déconnecté");
    });

});