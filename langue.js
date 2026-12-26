const boutonLangue = document.getElementById("langue");
const titre = document.querySelector("title");
const titreFrancais = titre.textContent;

function changerLangue(langue) {
    document.documentElement.lang = langue;
    document.title = langue === "en" ? titre.dataset.en : titreFrancais;
    try {
        localStorage.setItem("langue", langue);
    } catch (erreur) {
        console.log("La langue n'a pas pu être enregistrée");
    }
}

boutonLangue.addEventListener("click", function () {
    changerLangue(document.documentElement.lang === "fr" ? "en" : "fr");
});

try {
    if (localStorage.getItem("langue") === "en") {
        changerLangue("en");
    }
} catch (erreur) {
    console.log("La langue n'a pas pu être lue");
}
