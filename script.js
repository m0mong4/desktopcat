const toile = document.getElementById("chat");
const interrupteur = document.getElementById("lumiere");
const boutonsPelage = document.querySelectorAll("[data-pelage]");

const VUE_ENTIERE = [8, 10, 142, 114];
const VUE_TETE = [44, 16, 70, 70];

const NOMS_SPECIAUX = {
    " ": "SPACE", Backspace: "BACKSPACE", Enter: "ENTER", Tab: "TAB", CapsLock: "CAPS",
    Control: "CTRL", Alt: "ALT", AltGraph: "ALT", Meta: "META", Escape: "ESC",
    ArrowUp: "UP", ArrowDown: "DOWN", ArrowLeft: "LEFT", ArrowRight: "RIGHT",
    Home: "HOME", PageUp: "PGUP", PageDown: "PGDN"
};

let pelage = "gris";
let avant = maintenant();

function nomTouche(event) {
    if (event.code.startsWith("Digit")) {
        return event.code.replace("Digit", "");
    }
    if (event.key === "Shift") {
        return event.location === 2 ? "RSHIFT" : "SHIFT";
    }
    return NOMS_SPECIAUX[event.key] || event.key.toUpperCase();
}

function portraits() {
    bureau.visible = false;
    parties.legL.visible = false;
    parties.legR.visible = false;
    queue.visible = false;
    boutonsPelage.forEach(function (bouton) {
        habiller(bouton.dataset.pelage);
        dessiner(bouton.querySelector("canvas"), VUE_TETE);
    });
    bureau.visible = true;
    parties.legL.visible = true;
    parties.legR.visible = true;
    queue.visible = true;
    habiller(pelage);
}

function poser(id, reglage) {
    reglage();
    for (let i = 0; i < 60; i++) {
        animer(100.5 + i / 60);
    }
    dessiner(document.getElementById(id), VUE_ENTIERE);
}

function illustrations() {
    poser("pose-frappe", function () {
        appuyer("R");
        appuyer("O");
        etatChat.dernierGeste = 101;
        etatChat.derniereSouris = -9;
        etatChat.regardX = 0;
        etatChat.regardY = 0.5;
    });
    relacher("R");
    relacher("O");
    etatChat.frappe = [-9, -9];
    etatChat.derniereTouche = -9;
    poser("pose-souris", function () {
        etatChat.dernierGeste = 101;
        etatChat.derniereSouris = 101;
        etatChat.regardX = 0.5;
        etatChat.regardY = 0.4;
    });
    poser("pose-sieste", function () {
        etatChat.dernierGeste = 0;
        etatChat.derniereSouris = -9;
        etatChat.regardX = 0;
        etatChat.regardY = 0;
    });
    poser("pose-nuit", function () {
        eclairer(true);
        etatChat.dernierGeste = 101;
        appuyer("K");
        etatChat.frappe[0] = 101.4;
        etatChat.derniereTouche = 101;
        etatChat.dernierGeste = 101;
    });
    eclairer(false);
    relacher("K");
    etatChat.frappe = [-9, -9];
    etatChat.derniereTouche = -9;
    etatChat.dernierGeste = maintenant();
}

let chatVisible = true;

new IntersectionObserver(function (entrees) {
    chatVisible = entrees[0].isIntersecting;
}).observe(toile);

function boucle() {
    requestAnimationFrame(boucle);
    const t = maintenant();
    if (!chatVisible || t - avant < 1 / 31) {
        return;
    }
    animer(t);
    avant = t;
    dessiner(toile, VUE_ENTIERE);
}

document.addEventListener("keydown", function (event) {
    appuyer(nomTouche(event));
});

document.addEventListener("keyup", function (event) {
    relacher(nomTouche(event));
});

window.addEventListener("blur", function () {
    etatChat.tenue = [null, null];
});

document.addEventListener("pointermove", function (event) {
    const zone = toile.getBoundingClientRect();
    const x = event.clientX - (zone.left + zone.width / 2);
    const y = event.clientY - (zone.top + zone.height / 2);
    etatChat.regardX = Math.max(-1, Math.min(1, x / 400));
    etatChat.regardY = Math.max(-1, Math.min(1, y / 300));
    etatChat.derniereSouris = maintenant();
    etatChat.dernierGeste = etatChat.derniereSouris;
});

toile.addEventListener("pointerdown", function () {
    const lettres = "AZERTYUIOPQSDFGHJKLMWXCVBN";
    const lettre = lettres[Math.floor(Math.random() * lettres.length)];
    appuyer(lettre);
    setTimeout(function () {
        relacher(lettre);
    }, 150);
});

boutonsPelage.forEach(function (bouton) {
    bouton.addEventListener("click", function () {
        boutonsPelage.forEach(function (autre) {
            autre.setAttribute("aria-pressed", "false");
        });
        bouton.setAttribute("aria-pressed", "true");
        pelage = bouton.dataset.pelage;
        habiller(pelage);
        etatChat.dernierGeste = maintenant();
    });
});

interrupteur.addEventListener("change", function () {
    document.body.classList.toggle("nuit", interrupteur.checked);
    eclairer(interrupteur.checked);
});

eclairer(false);
portraits();
illustrations();
document.body.classList.toggle("nuit", interrupteur.checked);
eclairer(interrupteur.checked);
boucle();
