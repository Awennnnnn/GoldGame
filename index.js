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
     *  Réception d'une demande lancement de partie.
     *  on vérifie que le nombre de joueurs est suffisant
     *  ensuite on envoie un message à tous les joueurs pour les prévenir
     *  on créer
     */
    socket.on("goldgame", function() {
        var res = goldgame.startGame(numGame);
        //io.emit("board", res.board);
        var scores = JSON.parse(goldgame.scoresJSON());
        switch (res.status) {
            case -1 :
                socket.emit("message", { from: null, to: currentID, text: "Aucun autre joueur n'est disponible pour le moment", date: Date.now() });
                break;
            case 0:
                io.to(numGame).emit("goldgame", {idGame: numGame, teams : res.game.teams});
                io.to(numGame).emit("message", { from: null, to: null, text: "Début de la partie " + numGame, date: Date.now() });
                io.to(numGame).emit("liste", scores);
                io.to(numGame).emit("message", { from: null, to: null, text: "C'est à "+ res.game.teams[0].pseudo + " de jouer", date: Date.now() });
                sendColors(res.game.teams, numGame);
                gameEnded[numGame] = false;
                numGame++;
                break;
        }
    });

    /**
     * Envoi des couleurs aux joueurs dans le chat de la game en cours
     * @param teams
     * @param gameIDto
     */
    function sendColors(teams,gameIDto){
        for(let i = 0; i < teams.length; i++){
            io.to(gameIDto).emit("message", { from: null, to: null, text: "Joueur " + teams[i].pseudo + " porte la couleur " + teams[i].color, date: Date.now() });
        }
    }

    let gameEnded = [] ;

    /**
     * Réception d'un coup de la part du joueur
     * soit c'est le premier choix (case 0)
     * soit c'est le second choix (case 1)
     * param : coup : {idGame : idGame, choice : choice (0 ou 1), cartex : x, cartey : y}
     */
    socket.on("choice", function(data) {
        if(gameEnded[data.idGame] == true){
            return;
        }
        let res = goldgame.turn(data.player, data.carteX, data.carteY,data.choice, data.gameID);
        switch (res.status) {
            case -10 :
                socket.emit("message", { from: null, to: data.player, text: res.resultat, date: Date.now() });
                break;
            case -2 :
                socket.emit("message", { from: null, to: data.player, text: res.resultat, date: Date.now() });
                break;
            //C'est le premier choix
            case 0 :
                io.to(data.gameID).emit("showCard", {GR : 0, x: data.carteX, y: data.carteY, game: res.game, img : res.img, choice : 0,player : data.player});
                break;
            //C'est le deuxième choix
            case 1:
                io.to(data.gameID).emit("message", { from: null, to: null, text: "C'est à "+ res.tour + " de jouer", date: Date.now() });
                io.to(data.gameID).emit("showCard", {x: data.carteX, y: data.carteY, img: res.img, choice: data.choice, game : res.game, result: res.result, player : data.player});
                io.to(data.gameID).emit("liste", JSON.parse(goldgame.scoresJSON()));
                let getCardsLeft = goldgame.getCardsLeft(res.numGame);
                if(getCardsLeft == 0){
                    io.to(data.gameID).emit("message", { from: null, to: null, text: "Fin de la partie", date: Date.now() });
                    gameEnded[data.gameID] = true;
                }
                if(getCardsLeft <= 10){
                    io.to(data.gameID).emit("message", { from: null, to: null, text: "RUE VERS L'OR", date: Date.now() });
                }else {
                    io.to(data.gameID).emit("message", { from: null, to: null, text: "Il reste " + getCardsLeft + " cartes", date: Date.now() });
                }
                break;
        }
        if(res.goldrush){
            io.to(data.gameID).emit("message", {from: null, to :null, board : res.board, img : res.img, choice : 0});
        }

    });

    /**
     * Réception d'un message de tour et transmission à tous les joueurs de la game en question
     */
    socket.on("nextTurn", function(data) {
        io.to(data.gameID).emit("nextTurn", {firstCard : data.firstCard, secondCard : data.secondCard, result : data.result, player : data.player});
    });



    /**
     *  Gestion des déconnexions
     */

    // fermeture
    socket.on("logout", function() {
        // si client était identifié (devrait toujours être le cas)
        if (currentID) {
            var res = goldgame.endGame(currentID);
            console.log("Sortie de l'utilisateur " + currentID);
            // envoi de l'information de déconnexion
            socket.broadcast.emit("message",
                { from: null, to: null, text: currentID + " a quitté la partie, une IA très élaborée le remplace", date: Date.now() } );
            // suppression de l'entrée
            supprimer(currentID);
            // désinscription du client
            currentID = null;
            // envoi de la nouvelle liste pour mise à jour
            socket.broadcast.emit("liste", JSON.parse(goldgame.scoresJSON()));
        console.log("Sortie de l'utilisateur " + currentID);
        }
    });

    /**
     * Réception d'un socket lorsqu'un joueur quitte la partie
     */
    socket.on("leavegame", function(data) {
        var res = goldgame.endGame(currentID);
        socket.broadcast.emit("message", { from: null, to: null, text: currentID + " a quitté la partie, une IA très élaborée le remplace", date: Date.now() } );
        socket.leave(data.gameID);
        socket.join(numGame);
    });

    // déconnexion de la socket
    socket.on("disconnect", function(reason) {
        // si client était identifié
        if (currentID) {
            var res = goldgame.endGame(currentID);
            // envoi de l'information de déconnexion
            socket.broadcast.emit("message",
                { from: null, to: null, text: currentID + " vient de se déconnecter du jeu, une IA très élaborée le remplace", date: Date.now() } );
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