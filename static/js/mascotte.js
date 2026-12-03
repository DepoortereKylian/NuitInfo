console.log("Connnexion OK")

const mascotte = document.getElementById("mascotte")

// position de la mascotte acutelle
let posX = 100
let posY = 100

// l'endroit ou elle doit allez
let cibleX = 400
let cibleY = 300

// compteur de pause
let pause = 0

function animer(){
    //ecart avec cible
    const dx = cibleX - posX
    const dy = cibleY - posY

    //pythagore 
    const distance = Math.sqrt(dx * dx + dy * dy)

    // temps de pause
    if(pause > 0){
        pause --
    }

    else if (distance > 5) {
        // fait avancer la mascotte.
        posX = posX + (dx / distance) * 2  
        posY = posY + (dy / distance) * 2
    }

    else{
        choisirCible()
        pause = 120
    }

    mascotte.style.transform = `translate(${posX}px, ${posY}px)`;
    requestAnimationFrame(animer)
}

function choisirCible(){
    cibleX = Math.random() * (window.innerWidth -200)
    cibleY = Math.random() * (window.innerHeight -200)
}

animer()
