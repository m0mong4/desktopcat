const essayage = document.getElementById("essayage");
const boutonsTenue = document.querySelectorAll("[data-tenue]");

boutonsTenue.forEach(function (bouton) {
    bouton.addEventListener("click", function () {
        boutonsTenue.forEach(function (autre) {
            autre.setAttribute("aria-pressed", "false");
        });
        bouton.setAttribute("aria-pressed", "true");
        placerNom(bouton.dataset.tenue);
        essayage.src = "img/garde-robe/" + bouton.dataset.tenue + ".png";
    });
});

// hauteur (en pixels de l'image) du haut de la tête ou du chapeau
const HAUTS = {"casquette-rose": 6, "casquette-marron": 6, "casquette-prune": 6, "casquette-noire": 6, "casquette-carreaux": 6, "casquette-grise": 6, "bonnet": 13, "coiffe": 4, "noeud": 14, "casque": 4, "barrettes": 17, "perles": 17, "grelot": 17, "echarpe": 17, "capeline": 17, "lunettes": 17, "manchettes": 17};
const champNom = document.getElementById("nom");
const etiquette = document.getElementById("etiquette");
let tenue = "echarpe";

function placerNom(nouvelle) {
    tenue = nouvelle || tenue;
    etiquette.textContent = champNom.value.trim();
    etiquette.hidden = etiquette.textContent === "";
    etiquette.style.top = "calc(44px + " + (HAUTS[tenue] / 114) * (essayage.clientHeight) + "px)";
}

champNom.addEventListener("input", function () {
    placerNom();
});

// on tape un nom sans faire bouger le chat
champNom.addEventListener("keydown", function (event) {
    event.stopPropagation();
});

window.addEventListener("resize", function () {
    placerNom();
});
