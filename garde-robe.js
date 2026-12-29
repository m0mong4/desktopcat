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

champNom.addEventListener("keydown", function (event) {
    event.stopPropagation();
});

window.addEventListener("resize", function () {
    placerNom();
});

const onglets = document.querySelectorAll("[data-onglet]");

onglets.forEach(function (onglet) {
    onglet.addEventListener("click", function () {
        const garde = onglet.dataset.onglet === "tenues";
        onglets.forEach(function (autre) {
            autre.setAttribute("aria-pressed", autre === onglet);
        });
        document.getElementById("chat").hidden = garde;
        document.getElementById("vitrine").hidden = !garde;
        document.querySelector(".pelages").hidden = garde;
        document.getElementById("penderie").hidden = !garde;
        placerNom();
    });
});
