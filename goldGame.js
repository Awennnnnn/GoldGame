const Console = require("console");
/**
 *  Classe Card, représente une carte du jeu
 *  @param type : type de la carte
 *  @param img : chemin de l'image de la carte
 *  @param color : couleur de la carte
 *  @param value : valeur de la carte
 */
class Card {
    constructor(name, img, color, value) {
        this.name = name;
        this.img = img;
        this.color = color;
        this.value = value;
    }
    getImg() {
        return this.img ;
    }
    /**
     * @param card
     * @returns {tab[value de la pépité et couleur de mineur]
     *          || 0 si la pépite na pas pu être minée
     *          || -1 si le mineur 1 a gagné
     *          || -2 si le mineur 2 a gagné
     *          || -3 si les deux mineurs ont la même valeur
     *          || -4 si les deux cartes sont retirées sans changement de points
     */
    compare(card) {
        if(this.name == "pépite" && card.name == "mineur") {
            if(this.value <= card.value) {
                return [this.value, card.color] ;
            }else {
                return 0 ;
            }
        }
        if(this.name == "mineur" && card.name == "pépite") {
            if(this.value > card.value) {
                return [card.value, this.color] ;
            }else {
                return 0 ;
            }
        }
        if(this.name == "mineur" && card.name == "mineur") {
            if (this.value > card.value) {
                return -1;
            } else if (this.value < card.value) {
                return -2;
            }else {
                return -3;
            }
        }
        if(this.name == "pépite" && card.name == "pépite") {
            return -3 ;
        }
        if(this.name == "dynamite" || card.name == "dynamite") {
            return -4 ;
        }
    }
}
/**
 *  Classe team qui représente une équipe
 *  @param name : nom de l'équipe
 *  @param color : couleur de l'équipe
 *  @param score : score de l'équipe
 *
 */
class team {
    constructor(pseudo,id) {
        this.pseudo = pseudo;
        this.score = 0;
        this.teamid = id;
        switch (id) {
            case 0:
                this.color = "bleu" ;
                break
            case 1:
                this.color = "rouge" ;
                break
            case 2:
                this.color = "vert" ;
                break
            case 3:
                this.color = "orange" ;
                break
            case 4 :
                this.color = "violet" ;
                break
        }

    }

}
/**
 *  Classe board qui représente le plateau de jeu
 *  @param cards : tableau de cartes
 *  @param cardsLeft : nombre de cartes restantes
 */
class Board {
    constructor(cards) {
        this.cardsLeft = 64;
        this.board = new Array(8);
        for (let i = 0; i < 8; i++) {
            this.board[i] = new Array(8);
        }
        shuffle(cards);
        for (let i = 0; i < 8; i++) {
            for (let j = 0; j < 8; j++) {
                this.board[i][j] = cards[i * 8 + j];
            }
        }

    }
    getCard(x,y){
        return this.board[x][y];
    }
    removeCard(...cards){
        for(let card of cards){
            for (let i = 0; i < 8; i++) {
                for (let j = 0; j < 8; j++) {
                    if(this.board[i][j] === card){
                        this.board[i][j] = null;
                        this.cardsLeft--;
                    }
                }
            }
        }
    }
    getCardsLeft(){
        return this.cardsLeft;
    }

}
/**
 *  Classe Game qui représente une partie
 *  @param id : id de la partie
 *  @param players : tableau de joueurs
 *  @param teams : tableau d'équipes
 *  @param board : plateau de jeu
 *  @param turn : tour de jeu
 *  @param firstChoice : premier choix du joueur sauvegardé pour la comparaison
 *
 */
class Game {
    constructor(id,teams,board) {
        this.id = id;
        this.teams = teams;
        this.board = board;
        this.turnof = 0;
        this.firstChoice = null;
    }
}
/**
 *  fonction shuffle qui mélange un tableau
 *  @param array : tableau à mélanger
 *  @returns {array} : tableau mélangé
 */
function shuffle(array) {
    let currentIndex = array.length,  randomIndex;

    // While there remain elements to shuffle.
    while (currentIndex != 0) {

        // Pick a remaining element.
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;

        // And swap it with the current element.
        [array[currentIndex], array[randomIndex]] = [
            array[randomIndex], array[currentIndex]];
    }

    return array;
}
// scores des participants
var scores = {};        // { id -> number, ... }
// tableau des joueurs
var joueurs = {};
//tableau des joueurs en jeu
var inGame = {};
// nombre de parties jouées
var games = 0;
// tableau des joueurs deco
var deco = {};

/**
 *  Enregistre un défi ou résoud une bataille entre deux joueurs.
 *  @param  string  joueur1     le pseudo du premier joueur
 *  @param  string  joueur2     le pseudo du second joueur
 *  @param  string  choixJ1     le choix du joueur 1
 */


/**
 *  function instantiateBoard qui instancie le plateau de jeu
 *  @returns {Board} : plateau de jeu
 */
function instantiateBoard() {
    let cards = [] ;
    for(let i = 0; i < 5; i++) {
        cards.push(new Card("pépite", "img/pépite1.png", null, 1)) ;
        cards.push(new Card("pépite", "img/pépite4.png", null, 4)) ;
        cards.push(new Card("dynamite", "img/dynamite.png", null, null)) ;
    }
    for(let i = 0; i < 7; i++) {
        cards.push(new Card("pépite", "img/pépite2.png", null, 2)) ;
        cards.push(new Card("pépite", "img/pépite3.png", null, 3)) ;
    }
    for(let i = 0 ; i < 2 ; i++) {
        cards.push(new Card("mineur", "img/mineur2b.png", "bleu", 2)) ;
        cards.push(new Card("mineur", "img/mineur2v.png", "vert", 2)) ;
        cards.push(new Card("mineur", "img/mineur2r.png", "rouge", 2)) ;
        cards.push(new Card("mineur", "img/mineur2vi.png", "violet", 2)) ;
        cards.push(new Card("mineur", "img/mineur2o.png", "orange", 2)) ;

        cards.push(new Card("mineur", "img/mineur3b.png", "bleu", 3)) ;
        cards.push(new Card("mineur", "img/mineur3v.png", "vert", 3)) ;
        cards.push(new Card("mineur", "img/mineur3r.png", "rouge", 3)) ;
        cards.push(new Card("mineur", "img/mineur3vi.png", "violet", 3)) ;
        cards.push(new Card("mineur", "img/mineur3o.png", "orange", 3)) ;

        cards.push(new Card("mineur", "img/mineur4b.png", "bleu", 4)) ;
        cards.push(new Card("mineur", "img/mineur4v.png", "vert", 4)) ;
        cards.push(new Card("mineur", "img/mineur4r.png", "rouge", 4)) ;
        cards.push(new Card("mineur", "img/mineur4vi.png", "violet", 4)) ;
        cards.push(new Card("mineur", "img/mineur4o.png", "orange", 4)) ;
        if(i==1) {
            cards.push(new Card("mineur", "img/mineur5b.png", "bleu", 5)) ;
            cards.push(new Card("mineur", "img/mineur5v.png", "vert", 5)) ;
            cards.push(new Card("mineur", "img/mineur5r.png", "rouge", 5)) ;
            cards.push(new Card("mineur", "img/mineur5vi.png", "violet", 5)) ;
            cards.push(new Card("mineur", "img/mineur5o.png", "orange", 5)) ;
        }
    }
    return new Board(cards) ;
}

/**
 *  object gamesINstances qui contient les instances de parties
 */
var gamesInstances = {};


/**
 *  function nbPlayersinGame qui retourne le nombre de joueurs en jeu
 *  @returns {number} : nombre de joueurs en jeu
 */
function nbPlayersinGame() {
    let nb = 0;
    for(let i in inGame){
        if(inGame[i]){
            nb++;
        }
    }
    return nb;
}

/**
 * function startGame qui démarre une partie
 * vérifie si il y a assez de joueurs pour démarrer une partie
 * et créer une instance de partie avec les equipes et le plateau de jeu
 * @param numGame: id de la partie
 * @returns {{resultat: string, status: number}|{game: Game, status: number}}
 */
function startGame(numGame) {

    var size = Object.keys(joueurs).length;
    var sizeInGame = nbPlayersinGame();
    if(size - sizeInGame < 2 || size - sizeInGame > 5) {
        return { status: -1, resultat: 'Nombre de joueurs incorrect'} ;
    }
    else {
        let names = [];
        for(name in joueurs) {
            console.log("name = " + name);
            names.push(name);
        }
        var teams = [];

        switch (size) {
            case 2 :
                console.log("2 joueurs");
                teams.push(new team(names[0],0));
                teams.push(new team(names[1],1));
                teams.push(new team(names[0],2));
                teams.push(new team(names[1],3));
                teams.push(new team("neutre",4));
                break;
            case 3 :
                console.log("3 joueurs");
                teams.push(new team(names[0],0));
                teams.push(new team(names[1],1));
                teams.push(new team(names[2],2));
                teams.push(new team("neutre",4));
                teams.push(new team("neutre",4));
                break;
            case 4 :
                console.log("4 joueurs");
                teams.push(new team(names[0],0));
                teams.push(new team(names[1],1));
                teams.push(new team(names[2],2));
                teams.push(new team(names[3],3));
                teams.push(new team("neutre",4));
                break;
            case 5 :
                console.log("5 joueurs");
                teams.push(new team(names[0],0));
                teams.push(new team(names[1],1));
                teams.push(new team(names[2],2));
                teams.push(new team(names[3],3));
                teams.push(new team(names[4],4));
                break;

        }

        initPlayers();
        var game = new Game (numGame,teams, instantiateBoard()) ;
        gamesInstances[numGame] = game ;
        return { status: 0, game: game } ;
    }
}

/**
 * function initPlayers qui initialise les joueurs en jeu
 */

    function initPlayers() {
        for (let nickname in joueurs) {
            if (!inGame[nickname]) {
                inGame[nickname] = true;
            }
        }
    }
    function IAgenerateChoice(idGame) {
        let x = Math.floor(Math.random() * 77);
        let y = Math.floor(Math.random() * 77);
        let choice = gamesInstances[idGame].board[x][y];
        while (choice == null) {
            x = Math.floor(Math.random() * 77);
            y = Math.floor(Math.random() * 77);
            choice = gamesInstances[idGame].board[x][y];
        }
        return choice;

    }

    /**
     * function isTurnof qui vérifie si c'est le tour du joueur
     * vérifie à l'aide de la variable turnof
     * @param joueur
     * @param idGame
     * @returns {boolean}
     */
    function isTurnof(joueur, idGame) {
        if(gamesInstances[idGame].teams[gamesInstances[idGame].turnof].pseudo == "neutre") {
            gamesInstances[idGame].turnof++ ;
            return true ;
        }
        return gamesInstances[idGame].teams[gamesInstances[idGame].turnof].pseudo == joueur;
    }


    function isDisconnected(pseudo) {
        return deco[pseudo];
    }

    function increaseScore(pseudo, pts) {
        if (pseudo != "neutre") {
            scores[pseudo] += pts;
        }
    }

    function getCardsLeft(idGame) {
        console.log(idGame)
        return gamesInstances[idGame].board.getCardsLeft();
    }

    /**
     * function getCardsLeft qui retourne le nombre de cartes restantes dans le jeu
     * @param idGame
     * @returns {cardsleft}
     */
    function getCardsLeft(idGame) {
        console.log(idGame)
        return gamesInstances[idGame].board.getCardsLeft();
    }

    /**
     * function Turn qui permet de jouer un tour
     * Vérifie si la carte est jouable
     * Vérifie si c'est bien le tour du joueur ayant joué la carte
     * Si c'est le premier choix, on garde cette première carte en mémoire
     * Si c'est le deuxième choix, on réalise la comparaison entre les deux cartes
     * Puis on retourne le résultat de la comparaison
     * Si une pépite a été trouvée, on incrémente le score du joueur
     * @param joueur : joueur ayant réalisé le mouvement
     * @param carteX : coordonnée x de la carte
     * @param carteY : coordonnée y de la carte
     * @param choice : premier ou second choix du tour du joueur (0 ou 1)
     * @param idGame : id de la partie
     * @returns {{resultat: string, status: number}
     * |{game: *, img: *, status: number}
     * |{result: *, game: *, img, numGame, status: number}
     * |{status: number}}
     */


    function turn(joueur, carteX, carteY, choice, idGame) {
        if (gamesInstances[idGame].board.getCard(carteX, carteY) === null) {
            return {status: -10, resultat: 'Carte inexistante'};
        }
        //FAIRE CARTE VIDE
        console.log("DEBUT TOUR : " + joueur);
        console.log("carteX : " + carteX);
        console.log("carteY : " + carteY);
        console.log("choice : " + choice);
        console.log("idGame : " + idGame);

        if (gamesInstances[idGame].turnof >= 5) {
            gamesInstances[idGame].turnof = 0;
        }
        if (!isTurnof(joueur, idGame)) {
            return {status: -10, resultat: 'Ce n\'est pas votre tour'};
        }

        if (choice == 0) {
            if (!isDisconnected(joueur)) {
                gamesInstances[idGame].firstChoice = gamesInstances[idGame].board.getCard(carteX, carteY);
            } else {
                gamesInstances[idGame].firstChoice = IAgenerateChoice(idGame);
            }
            return {status: 0, game: gamesInstances [idGame], img: gamesInstances[idGame].firstChoice.getImg()};
        }

        let card;
        if (!isDisconnected(joueur)) {
            card = gamesInstances[idGame].board.getCard(carteX, carteY);
        } else {
            card = IAgenerateChoice(idGame);
        }


        let card2 = gamesInstances[idGame].firstChoice;
        if (card === card2) {
            return {status: -2, resultat: 'Vous ne pouvez pas choisir la même carte'};
        }

        let res = card.compare(card2);

        switch (res) {
            case 0 - 3 :
                break;
            case -1 :
                gamesInstances[idGame].board.removeCard(card2);
                break;
            case -2 :
                gamesInstances[idGame].board.removeCard(card);
                break;
            case -4 :
                gamesInstances[idGame].board.removeCard(card)
                gamesInstances[idGame].board.removeCard(card2);
                break;
            default :
                switch (res[1]) {
                    case 'bleu' :
                        increaseScore(gamesInstances[idGame].teams[0].pseudo, res[0]);
                        break;
                    case 'rouge' :
                        increaseScore(gamesInstances[idGame].teams[1].pseudo, res[0]);
                        break;
                    case 'vert' :
                        increaseScore(gamesInstances[idGame].teams[2].pseudo, res[0]);
                        break;
                    case 'orange' :
                        increaseScore(gamesInstances[idGame].teams[3].pseudo, res[0]);
                        break;
                    case 'violet' :
                        increaseScore(gamesInstances[idGame].teams[4].pseudo, res[0]);
                        break;
                }
                gamesInstances[idGame].board.removeCard(card)
                gamesInstances[idGame].board.removeCard(card2);
                break;
        }
        gamesInstances[idGame].turnof++;
        gamesInstances[idGame].firstChoice = null;
        return {game: gamesInstances[idGame], numGame: idGame, result: res, img: card.getImg(), status: 1, tour: gamesInstances[idGame].teams[gamesInstances[idGame].turnof].pseudo};
    }

    function endGame(pseudo) {
        delete inGame[pseudo];
        deco[pseudo] = true;
        if (sizeInGame == 1) {

        }
    }

    /**
     *  Ajoute l'utilisateur à l'ensemble
     */
    function ajouter(pseudo) {
        joueurs[pseudo] = pseudo;
        scores[pseudo] = 0;
    }

    /**
     *  Supprime l'utilisateur passé en paramètre et efface ses scores et ses défis (lancés ou en attente).
     */
    function supprimer(pseudo) {
        // suppression des lanceurs de défis
        delete joueurs[pseudo];
        // suppression des scores
        delete scores[pseudo];
        //suppression des joueurs en jeu
        endGame(pseudo);
        // suppression

    }

    /**
     *  Renvoie un chaine JSON
     */
    function scoresJSON() {
        return JSON.stringify(scores);
    }


// Définition des fonctions exportées
    module.exports = {ajouter, supprimer, scoresJSON, startGame, turn, endGame, getCardsLeft};
