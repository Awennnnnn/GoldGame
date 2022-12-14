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



/***************************************************************
 *              Gestion des parties en cours
 ***************************************************************/
const goldgame = require("./goldGame.js");
var numGame = "1";       // numéro de la partie en cours

/**
 *  Supprime les infos associées à l'utilisateur passé en paramètre.
 *  @param  string  id  l'identifiant de l'utilisateur à effacer
 */
function supprimer(id) {
    delete clients[id];
    goldgame.supprimer(id);
}

function ajouter(id) {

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
        socket.join(numGame);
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
    socket.on("goldgame", function() {
        var res = goldgame.startGame(numGame);
        //io.emit("board", res.board);
        var scores = JSON.parse(goldgame.scoresJSON());
        switch (res.status) {
            case -1 :
                socket.emit("message", { from: null, to: currentID, text: "Aucun autre joueur n'est disponible pour le moment", date: Date.now() });
                break;
            case 0:
                io.to(numGame).emit("goldgame", {date: Date.now() , idGame: numGame, teams : res.teams});
                io.to(numGame).emit("message", { from: null, to: null, text: "Début de la partie " + numGame, date: Date.now() });
                io.to(numGame).emit("liste", scores);
                io.to(numGame).emit("message", { from: null, to: null, text: "C'est à "+ res.teams[0].pseudo + " de jouer", date: Date.now() });
                numGame++;
                break;
        }
    });

    let waitNextTurn = 0 ;
    socket.on("choice", function(data) {
        console.log("choice index = " + data.choice);
        console.log("waitNextTurn = " + waitNextTurn);
        let res = goldgame.turn(data.player, data.carteX, data.carteY,data.choice, waitNextTurn);
        if(res == -1){
            socket.emit("message", { from: null, to: data.player, text: "Veuillez appuyer sur le bouton next turn", date: Date.now() });
            return ;
        }
        console.log("res status = " + res.status);
        console.log("res result = " + res.result);

        switch (res.status) {
            case -1 :
                socket.emit("message", { from: null, to: data.player, text: "C'est pas à vous de jouer", date: Date.now() });
                break;
            case -10 :
                socket.emit("message", { from: null, to: data.player, text: "C'est pas à vous de jouer", date: Date.now() });
                break;
            case -2 :
                socket.emit("message", { from: null, to: data.player, text: "Vous avez déjà cette carte joué", date: Date.now() });
                break;
            case 0 :
                io.to(data.gameID).emit("showCard", {x: data.carteX, y: data.carteY, board : res.board, img : res.img, choice : 0});
                break ;
            case 1:
                console.log(data.choice) ;
                console.log("Second choice index");
                waitNextTurn = 1 ;
                io.to(data.gameID).emit("showCard", {x: data.carteX, y: data.carteY, img: res.img, choice: data.choice, board : res.board, result: res.result, player : data.player, teams : res.teams});
                io.to(data.gameID).emit("liste", JSON.parse(goldgame.scoresJSON()));
        }
        if(res.goldrush){
            io.to(data.gameID).emit("message", {from: null, to :null, board : res.board, img : res.img, choice : 0});
        }
    });
    socket.on("nextTurn", function(data) {
        io.emit("nextTurn", {firstCard : data.firstCard, secondCard : data.secondCard, result : data.result});
    });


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

    socket.on("leavegame", function(data) {
        var res = goldgame.endGame(currentID);
        socket.broadcast.emit("message", { from: null, to: null, text: currentID + " a quitté la partie", date: Date.now() } );
        socket.leave(data.gameID);
        socket.join(numGame);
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