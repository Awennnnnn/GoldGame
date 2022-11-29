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
        shuffle(cards);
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
// défis en cours
var defis = {};         // { id -> { adversaire1 => choix1, adversaire2 => choix2 }, ... }
// scores des participants
var scores = {};        // { id -> number, ... }
// tableau des joueurs
var joueurs = [];

var beats = {
    "rock": { "scissors": "crushes", "lizard": "crushes" },
    "lizard": { "spock": "poisons", "paper": "eats" },
    "scissors": { "lizard": "decapitate", "paper" : "cut" },
    "spock": { "scissors" : "smashes", "rock": "vaporizes" },
    "paper": { "rock": "covers", "spock": "disproves" }
};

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
}

/**
 *  Enregistre un défi ou résoud une bataille entre deux joueurs.
 *  @param  string  joueur1     le pseudo du premier joueur
 *  @param  string  joueur2     le pseudo du second joueur
 *  @param  string  choixJ1     le choix du joueur 1
 */

function startGame() {
    console.log("test") ;
    let card = new Card("mineur","../img/1.png",1,1) ;
    let card2 = new Card("mineur","../img/1.png",1,2) ;
    console.log(card.compare(card2)) ;
    let cards = instantiateBoard() ;
    const board = new Board(cards);
    if(joueurs.size < 2 || joueurs.size > 5) {
        return { status: -1, message: 'Nombre de joueurs incorrect'} ;
    }

    return { status: 0, resultat: game()} ;
}

function game() {
    let tabJoueur = [];
    for(let i = 0; i < joueurs.size; i++) {
        tabJoueur.push(new Player(joueurs[i],i)) ;
    }
    return joueurs[0] ;
}

function defier(joueur1, joueur2, choixJ1) {
    if (! defis[joueur1]) {
        return { status: -1, message: `Le joueur ${joueur1} n'existe pas.` };
    }
    if (! defis[joueur2]) {
        return { status: -1, message: `Le joueur ${joueur2} n'existe pas.` };
    }
    if (! beats[choixJ1]) {
        return { status: -1, message: `Le choix du joueur (${choixJ1}) est incorrect.` };
    }
    // si le joueur1 était défié par joueur2
    if (defis[joueur2][joueur1]) {
        return { status: 0, resultat: bataille(joueur2, defis[joueur2][joueur1], joueur1, choixJ1) };
    }
    // si on se défie soi-même
    if (joueur1 == joueur2) {
        return { status: -1, message: "Impossible de se défier soi-même." };
    }
    // si le joueur1 est déjà en train de défier le joueur2
    if (defis[joueur1][joueur2]) {
        return { status: -2, message: `Un défi à ${joueur2} est déjà en attente.`};
    }
    defis[joueur1][joueur2] = choixJ1;
    return { status: 1, message: `Défi lancé à ${joueur2}.` };
}


/**
 *  Ajoute l'utilisateur à l'ensemble
 */
function ajouter(pseudo) {
    if (defis[pseudo]) {
        return false;
    };
    joueurs.push(pseudo);
    console.log(joueurs);
    defis[pseudo] = {};
    scores[pseudo] = 0;
    return true;
}

/**
 *  Supprime l'utilisateur passé en paramètre et efface ses scores et ses défis (lancés ou en attente).
 */
function supprimer(pseudo) {
    // suppression des lanceurs de défis
    delete defis[pseudo];
    // suppression des scores
    delete scores[pseudo];
    // suppression
    for (let p in defis) {
        delete defis[p][pseudo];
    }
}

/**
 *  Renvoie un chaine JSON
 */
function scoresJSON() {
    return JSON.stringify(scores);
}


/**
 *  Compare les mains, détermine le vainqueur, le perdant, supprime le défi (chez joueur1), met à jour les scores
 *  et renvoie un objet informant du résultat.
 *  @return
 */
function bataille(joueur1, choix1, joueur2, choix2) {
    // cas d'un match nul
    if (choix1 == choix2) {
        var matchNul = `:${choix1}: vs. :${choix2}: - égalité`;
        // supprime le défi chez joueur1
        delete defis[joueur1][joueur2];
        return { vainqueur: null, perdant: null, message: matchNul };
    }

    // compare les mains et détermine le vainqueur et le perdant
    var vainqueur = (beats[choix1][choix2]) ? joueur1 : joueur2;
    var perdant = (vainqueur == joueur1) ? joueur2 : joueur1;
    // notifie le vainqueur et le perdant
    var resume = (beats[choix1][choix2])
        ? `:${choix1}: ${beats[choix1][choix2]} :${choix2}:`
        : `:${choix2}: ${beats[choix2][choix1]} :${choix1}:`;
    // supprime le défi chez joueur1
    delete defis[joueur1][joueur2];
    // met à jour le score
    scores[vainqueur]++;
    return { vainqueur: vainqueur, perdant: perdant, message: resume };
}


// Définition des fonctions exportées
module.exports = { ajouter, supprimer, scoresJSON, startGame};
