class Card {
    constructor(name, img, color, value) {
        this.name = name;
        this.img = img;
        this.color = color;
        this.value = value;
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
            if(this.value < card.value) {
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
            return 4 ;
        }
    }
}

class Player {
    constructor(pseudo,id) {
        this.pseudo = pseudo;
        this.score = 0;
        this.id = id;
    }
    increaseScore(points){
        this.score += points;
    }
}

class Board {
    constructor(cards) {
        this.board = new Array(8);
        for (let i = 0; i < 8; i++) {
            this.board[i] = new Array(8);
        }
        //shuffle(cards);
        for (let i = 0; i < 8; i++) {
            for (let j = 0; j < 8; j++) {
                this.board[i][j] = cards[i * 8 + j];
            }
        }
        console.log(this.board[0][0].name);
    }
}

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
    console.log(cards.length) ;
    return new Board(cards) ;

}

/**
 *  Enregistre un défi ou résoud une bataille entre deux joueurs.
 *  @param  string  joueur1     le pseudo du premier joueur
 *  @param  string  joueur2     le pseudo du second joueur
 *  @param  string  choixJ1     le choix du joueur 1
 */

function startGame() {
    let card = new Card("mineur","../img/1.png",1,1) ;
    let card2 = new Card("mineur","../img/1.png",1,2) ;
    //console.log(card.compare(card2)) ;
    const board = instantiateBoard();
    var size = Object.keys(joueurs).length;
    var sizeInGame = Object.keys(inGame).length;
    console.log("joueur en jeu : "+ sizeInGame) ;
    /*if(size - sizeInGame < 2 || size - sizeInGame > 5) {
        return { status: -1, resultat: 'Nombre de joueurs incorrect'} ;
    }
    else {
        return { status: 0, resultat: game()} ;
    }*/
    return { status: 0, resultat: game()} ;
}

function game() {
    for (let c in joueurs) {
        if (inGame[c] == undefined) {
            inGame[c] = joueurs[c];
        }
    }
    let tabJoueur = [];
    for(let i = 0; i < joueurs.size; i++) {
        tabJoueur.push(new Player(joueurs[i],i)) ;
    }
    return joueurs[0];
}

function quitterPartie(c) {
    delete inGame[c];
}

function endGame() {
    if (Object.keys(joueurs).length < 2) {

        return { status: -1, vainqueur: joueurs[0]} ;
    }
    return { status: 0, resultat: 'Partie terminée'} ;
}

/**
 *  Ajoute l'utilisateur à l'ensemble
 */
function ajouter(pseudo) {
    joueurs[pseudo] = pseudo;
    scores[pseudo] = 0;
    console.log(joueurs);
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
    quitterPartie(pseudo);
    // suppression
}

/**
 *  Renvoie un chaine JSON
 */
function scoresJSON() {
    return JSON.stringify(scores);
}



// Définition des fonctions exportées
module.exports = { ajouter, supprimer, scoresJSON, startGame};
