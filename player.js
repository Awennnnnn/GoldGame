class player {
    constructor(pseudo,id) {
        this.pseudo = pseudo;
        this.score = 0;
        this.id = id;
    }
    increseScore(points){
        this.score += points;
    }
}