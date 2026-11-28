// Le titre n'apparaît en fondu qu'à la première page ouverte pendant la visite.
// Sans stockage de session (navigation privée stricte), pas de fondu : il se rejouerait à chaque page.
(function () {
    try {
        if (sessionStorage.getItem("biais-visite")) return;
        sessionStorage.setItem("biais-visite", "1");
    } catch (e) {
        return;
    }
    document.documentElement.classList.add("premiere-visite");
})();

// Sur ordinateur, l'en-tête des chapitres reste collé en haut de la fenêtre. La feuille de style a besoin
// de sa hauteur pour qu'un lien du sommaire amène le titre visé sous l'en-tête, et non derrière.
(function () {
    function mesurer() {
        var entete = document.querySelector(".entete");
        if (entete) document.documentElement.style.setProperty("--entete", entete.offsetHeight + "px");
    }
    document.addEventListener("DOMContentLoaded", mesurer);
    window.addEventListener("load", mesurer);
    window.addEventListener("resize", mesurer);
})();

// Le Biais est en pause : un encart rouge translucide reste au premier plan, sur toutes les pages.
// Une fois fermé, il le reste pendant la navigation. Il revient quand l'accueil est rechargé, ou quand
// on revient sur le site après DELAI. Sans stockage local, il revient à chaque page.
// Gardé : le faux navigateur des tests n'a pas de createElement.
(function () {
    var DELAI = 30 * 60 * 1000; // 30 minutes d'absence
    var CLE = "biais-pause-fermee"; // dernière heure de présence, encart fermé

    function noter() {
        try { localStorage.setItem(CLE, String(Date.now())); } catch (e) {}
    }
    function oublier() {
        try { localStorage.removeItem(CLE); } catch (e) {}
    }
    function ferme() {
        try {
            var heure = Number(localStorage.getItem(CLE));
            return heure > 0 && Date.now() - heure < DELAI;
        } catch (e) {
            return false;
        }
    }
    function accueilRecharge() {
        if (!document.querySelector(".accueil") || !window.performance || !performance.getEntriesByType) return false;
        var chargement = performance.getEntriesByType("navigation")[0];
        return !!chargement && chargement.type === "reload";
    }
    function creer() {
        var encart = document.createElement("aside");
        encart.className = "pause-filigrane";
        encart.setAttribute("role", "note");
        encart.innerHTML =
            "<h2>Le Biais est mise en pause</h2>" +
            "<p>Le Biais est une application de carnet de pâturage, de soins et d’estive, conçue par deux bergers, Noé et Thomas.</p>" +
            "<p>À la suite d’un débat soulevé par des adhérent·es de l’<a href=\"https://abbasp.fr/\">ABBASP</a>, l’application est mise en pause. " +
            "En effet, certain·es craignent qu’elle devienne à terme imposée, ou qu’elle s’impose dans le métier, " +
            "et que ce type d’outil ne soit pas souhaitable dans nos pratiques. " +
            "Ces inquiétudes sont légitimes, et nous pensons qu’elles méritent d’être discutées ensemble.</p>" +
            "<p>Pour laisser la place au débat et à la discussion, l’application n’est donc plus téléchargeable pour le moment.</p>" +
            "<p>Vous souhaitez <a href=\"mailto:abbasp.asso@gmail.com?subject=%5BLe%20Biais%5D\">participer à cette discussion ? Écrivez-nous</a>.</p>";
        var croix = document.createElement("button");
        croix.type = "button";
        croix.className = "pause-fermer";
        croix.setAttribute("aria-label", "Fermer l’annonce");
        croix.textContent = "×";
        croix.addEventListener("click", function () {
            noter();
            encart.remove();
        });
        encart.insertBefore(croix, encart.firstChild);
        document.body.appendChild(encart);
    }
    // Affiche ou retire l'encart selon qu'il a été fermé il y a peu.
    function actualiser() {
        var encart = document.querySelector(".pause-filigrane");
        if (ferme()) {
            noter();
            if (encart) encart.remove();
        } else {
            oublier();
            if (!encart) creer();
        }
    }
    function poser() {
        if (!document.createElement || !document.body) return;
        if (accueilRecharge()) oublier();
        actualiser();
        // Quitter la page note l'heure du départ ; y revenir (onglet, retour arrière) réévalue.
        document.addEventListener("visibilitychange", function () {
            if (document.visibilityState === "visible") actualiser();
            else if (ferme()) noter();
        });
        window.addEventListener("pageshow", function (e) {
            if (e.persisted) actualiser();
        });
    }
    if (document.readyState === "loading" || !document.readyState) document.addEventListener("DOMContentLoaded", poser);
    else poser();
})();
