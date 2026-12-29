const K = 0.055;
const KX = -0.25;
const KY = 1.19;
const KZ = -0.55;
const SOURIS_X = 1.17;
const DEGRE = Math.PI / 180;

const EPAULES = [[-0.215, 0.55, -0.1], [0.185, 0.55, -0.1]];
const PATTES = [[-0.215, 1.085, -0.375], [0.185, 1.045, -0.445]];

const TOUCHES = {};

function rangee(lettres, x, z) {
    for (let i = 0; i < lettres.length; i++) {
        TOUCHES[lettres[i]] = [x + 2.53 * i, z];
    }
}

rangee("1234567890", -4.2, -4.2);
rangee("AZERTYUIOP", -2.9, -1.6);
rangee("QSDFGHJKLM", -2.1, 0.8);
rangee("WXCVBN", -1.1, 3.3);

Object.assign(TOUCHES, {
    ESC: [-6.8, -4.2], MINUS: [21.1, -4.2], EQUALS: [23.6, -4.2], BACKSPACE: [27.3, -4.2],
    HOME: [31.4, -4.2], TAB: [-6.1, -1.6], "[": [22.3, -1.6], "]": [24.8, -1.6],
    BACKSLASH: [27.6, -1.6], PGUP: [31.4, -1.6], CAPS: [-5.7, 0.8], ";": [23, 0.8],
    ENTER: [27.3, 0.8], PGDN: [31.4, 0.8], SHIFT: [-5.4, 3.3], ",": [14.2, 3.3],
    ".": [16.7, 3.3], "/": [19.2, 3.3], RSHIFT: [24, 3.3], CTRL: [-5.9, 5.6],
    META: [-2.6, 5.6], ALT: [0.5, 5.6], SPACE: [10, 5.6], UP: [28.9, 3.3],
    LEFT: [26.4, 5.6], DOWN: [28.9, 5.6], RIGHT: [31.4, 5.6]
});

const scene = new THREE.Scene();
const monde = new THREE.Group();
monde.rotation.x = Math.PI;
scene.add(monde);

const camera = new THREE.PerspectiveCamera(26, 1.2, 0.1, 50);
camera.position.set(0, -0.5 + 6.1 * Math.sin(33 * DEGRE), 0.2 + 6.1 * Math.cos(33 * DEGRE));
camera.rotation.x = -33 * DEGRE;

const rendu = new THREE.WebGLRenderer({ alpha: true });

const ambiante = new THREE.AmbientLight(0xffffff, 1);
const soleil = new THREE.PointLight(0xffffff, 1, 0, 0);
soleil.position.set(-3, 4, 5);
scene.add(ambiante, soleil);

const parties = {};
const poils = [];
const pattes = [[], []];

function lire(texte, Type) {
    const binaire = atob(texte);
    const octets = new Uint8Array(binaire.length);
    for (let i = 0; i < binaire.length; i++) {
        octets[i] = binaire.charCodeAt(i);
    }
    return new Type(octets.buffer);
}

function pivot(x, y, z, contenu) {
    const dehors = new THREE.Group();
    const dedans = new THREE.Group();
    dehors.position.set(x, y, z);
    dedans.position.set(-x, -y, -z);
    dedans.add(...contenu);
    dehors.add(dedans);
    return dehors;
}

["body", "head", "legL", "legR", "tail"].forEach(function (nom) {
    parties[nom] = new THREE.Group();
});

MODELE.forEach(function (morceau) {
    const points = Float32Array.from(lire(morceau.points, Int16Array), function (v) {
        return v / 10000;
    });
    let forme = new THREE.BufferGeometry();
    forme.setAttribute("position", new THREE.BufferAttribute(points, 3));
    forme.setIndex(new THREE.BufferAttribute(lire(morceau.faces, Uint16Array), 1));
    forme.computeVertexNormals();
    forme = forme.toNonIndexed();
    const couleurs = new Float32Array(forme.attributes.position.count * 3);
    forme.setAttribute("color", new THREE.BufferAttribute(couleurs, 3));
    const objet = new THREE.Mesh(forme, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    objet.frustumCulled = false;
    parties[morceau.partie].add(objet);
    poils.push({ forme: forme, partie: morceau.partie, oreille: morceau.oreille });
    if (morceau.partie === "legL" || morceau.partie === "legR") {
        const i = morceau.partie === "legL" ? 0 : 1;
        pattes[i].push({ forme: forme, repos: forme.attributes.position.array.slice() });
    }
});

function couleurPoil(pelage, partie, x, y, z, oreille) {
    if (oreille) {
        return "#f4a9bb";
    }
    const patte = y > 0.98 && partie.startsWith("leg");
    const museau = partie === "head" && z < -0.22 && Math.hypot(x / 1.6, y - 0.25) < 0.14;
    const torse = partie === "body" && z < -0.12 && Math.abs(x) < 0.24 - (y - 0.4) * 0.15;
    const rayure = Math.sin(y * 26 + Math.sin(x * 8) * 1.6) > 0.6
        && (z > -0.15 || partie === "tail" || (y < -0.12 && Math.abs(x) < 0.25));
    const blanc = patte || museau || torse;

    if (pelage === "smoking") {
        return blanc ? "#fbf8f2" : "#2e2b33";
    }
    if (pelage === "roux") {
        if (blanc) {
            return "#fff1da";
        }
        return rayure ? "#d9782c" : "#f5a247";
    }
    if (pelage === "blanc") {
        return "#fbf8f2";
    }
    if (pelage === "noir") {
        return "#2e2b33";
    }
    if (pelage === "calico") {
        if (Math.hypot(x + 0.3, y + 0.25, z) < 0.34 || (partie === "body" && x > 0.15 && z > -0.1)) {
            return "#f29a3f";
        }
        if (Math.hypot(x - 0.3, y + 0.3) < 0.26 || partie === "tail") {
            return "#3a343c";
        }
        return "#fbf8f2";
    }
    if (pelage === "siamois") {
        const masque = partie === "head" && z < -0.15 && Math.hypot(x, y - 0.12) < 0.24;
        return patte || partie === "tail" || masque ? "#5b4238" : "#f1e2c8";
    }
    if (pelage === "tigre") {
        if (museau || torse) {
            return "#e8dccb";
        }
        return rayure ? "#5d4b40" : "#a58b74";
    }
    return "#b9b6be";
}

function habiller(pelage) {
    const couleur = new THREE.Color();
    poils.forEach(function (poil) {
        const p = poil.forme.attributes.position.array;
        const c = poil.forme.attributes.color;
        for (let i = 0; i < p.length; i += 9) {
            const x = (p[i] + p[i + 3] + p[i + 6]) / 3;
            const y = (p[i + 1] + p[i + 4] + p[i + 7]) / 3;
            const z = (p[i + 2] + p[i + 5] + p[i + 8]) / 3;
            couleur.set(couleurPoil(pelage, poil.partie, x, y, z, poil.oreille));
            for (let j = 0; j < 3; j++) {
                couleur.toArray(c.array, i + j * 3);
            }
        }
        c.needsUpdate = true;
    });
}

const blancOeil = new THREE.MeshBasicMaterial({ color: "#1d5a66" });
const noirOeil = new THREE.MeshBasicMaterial({ color: "#050608" });

function disque(rayon, matiere, z) {
    const rond = new THREE.Mesh(new THREE.SphereGeometry(rayon, 24, 16), matiere);
    rond.scale.z = 0.25;
    rond.position.z = z;
    return rond;
}

const iris = [];
const paupieres = [];

[-1, 1].forEach(function (cote) {
    const pupille = disque(0.153, noirOeil, -0.032);
    const oeil = new THREE.Group();
    oeil.add(disque(0.18, blancOeil, 0), pupille);
    oeil.position.set(cote * (0.185 + 0.152 * Math.sin(20 * DEGRE)), 0.095, -0.255 - 0.152 * Math.cos(20 * DEGRE));
    oeil.rotation.y = -cote * 20 * DEGRE;
    iris.push(pupille);
    paupieres.push(oeil);
});

const hochement = pivot(0, 0, 0.35, [parties.head, ...paupieres]);
const tete = pivot(0, 0, 0.35, [hochement]);
const queue = pivot(0, 0.8, 0.5, [parties.tail]);
const chatEntier = new THREE.Group();
chatEntier.add(parties.body, tete, parties.legL, parties.legR, queue);

const bureau = new THREE.Group();
monde.add(chatEntier, bureau);

const lumiereClavier = new THREE.MeshBasicMaterial();
const clavier = [];
const souris = new THREE.Group();

OBJETS.forEach(function (objet) {
    const points = Float32Array.from(lire(objet.points, Int16Array), function (v) {
        return v / 10000;
    });
    const normales = Float32Array.from(lire(objet.normales, Int8Array), function (v) {
        return v / 127;
    });
    const forme = new THREE.BufferGeometry();
    forme.setAttribute("position", new THREE.BufferAttribute(points, 3));
    forme.setAttribute("normal", new THREE.BufferAttribute(normales, 3));
    forme.setIndex(new THREE.BufferAttribute(lire(objet.faces, Uint32Array), 1));
    const matiere = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
    matiere.color.setRGB(...objet.couleur);
    const maille = new THREE.Mesh(forme, matiere);
    maille.frustumCulled = false;
    if (objet.partie === "mouse") {
        souris.add(maille);
    } else {
        clavier.push({ maille: maille, sorte: objet.couleur[0], jour: matiere });
        bureau.add(maille);
    }
});
bureau.add(souris);

function bloc(largeur, hauteur, profondeur, matiere) {
    const boite = new THREE.Mesh(new THREE.BoxGeometry(largeur, hauteur, profondeur), matiere);
    boite.visible = false;
    bureau.add(boite);
    return boite;
}

const dessous = bloc(2.36, 0.01, 0.9, lumiereClavier);
dessous.position.set(KX, KY + 0.11, KZ);
const lueur = bloc(0.2, 0.012, 0.19, new THREE.MeshBasicMaterial({ color: "#ffb52e" }));

function couleurJour(sorte) {
    if (sorte > 0.9) {
        return "#ffffff";
    }
    if (sorte > 0.4) {
        return "#8a84a3";
    }
    return sorte > 0.1 ? "#6d6785" : "#554f6b";
}

const toucheSombre = new THREE.MeshLambertMaterial({ color: "#3a3548", side: THREE.DoubleSide });

clavier.forEach(function (piece) {
    piece.jour.color.set(couleurJour(piece.sorte));
});

function couleurLed(t) {
    const teinte = (t * 45) % 360;
    function canal(n) {
        const k = (n + teinte / 60) % 6;
        return 1 - 0.75 * Math.max(0, Math.min(k, 4 - k, 1));
    }
    lumiereClavier.color.setRGB(canal(5), canal(3), canal(1));
}

const etatChat = {
    atteinte: [[0, 0, 0], [0, 0, 0]],
    but: [[0, 0, 0], [0, 0, 0]],
    tenue: [null, null],
    frappe: [-9, -9],
    derniereTouche: -9,
    derniereSouris: -9,
    dernierGeste: 0,
    regardX: 0,
    regardY: 0,
    nuit: false,
    dort: false
};

function maintenant() {
    return performance.now() / 1000;
}

function appuyer(nom) {
    const touche = TOUCHES[nom];
    if (!touche) {
        return;
    }
    const x = KX - (touche[0] - 12.4) * K;
    const z = KZ + (touche[1] - 0.6) * K;
    const i = x < KX ? 0 : 1;
    etatChat.but[i] = [x - PATTES[i][0], KY - 0.11 - PATTES[i][1], z - PATTES[i][2]];
    etatChat.tenue[i] = nom;
    etatChat.frappe[i] = maintenant();
    etatChat.derniereTouche = etatChat.frappe[i];
    etatChat.dernierGeste = etatChat.frappe[i];
    lueur.position.set(x, KY - 0.045, z);
}

function relacher(nom) {
    for (let i = 0; i < 2; i++) {
        if (etatChat.tenue[i] === nom) {
            etatChat.tenue[i] = null;
        }
    }
}

function etirer(i, d) {
    const ax = PATTES[i][0] - EPAULES[i][0];
    const ay = PATTES[i][1] - EPAULES[i][1];
    const az = PATTES[i][2] - EPAULES[i][2];
    const longueur = ax * ax + ay * ay + az * az;
    pattes[i].forEach(function (patte) {
        const base = patte.repos;
        const points = patte.forme.attributes.position.array;
        for (let v = 0; v < base.length; v += 3) {
            const t = ((base[v] - EPAULES[i][0]) * ax + (base[v + 1] - EPAULES[i][1]) * ay
                + (base[v + 2] - EPAULES[i][2]) * az) / longueur;
            const poids = Math.max(0, Math.min(1, t / 0.8));
            for (let c = 0; c < 3; c++) {
                points[v + c] = base[v + c] + poids * d[c];
            }
        }
        patte.forme.attributes.position.needsUpdate = true;
    });
}

function adoucir(depart, arrivee, force, duree) {
    return depart + (arrivee - depart) * (1 - Math.pow(1 - force, duree * 60));
}

function animer(t, duree) {
    etatChat.dort = t - etatChat.dernierGeste > 12;
    const sourisActive = t - etatChat.derniereSouris < 1 && t - etatChat.derniereTouche > 0.6;
    const gx = etatChat.regardX;
    const gy = etatChat.regardY;

    souris.position.x = gx * 0.07;
    souris.position.z = -gy * 0.07;
    lueur.visible = etatChat.tenue[0] !== null || etatChat.tenue[1] !== null || t - etatChat.derniereTouche < 0.15;
    couleurLed(t);

    for (let i = 0; i < 2; i++) {
        let cible = [0, 0, 0];
        if (etatChat.tenue[i] || t - etatChat.frappe[i] < 0.18) {
            cible = etatChat.but[i];
        } else if (i === 1 && sourisActive) {
            cible = [SOURIS_X + gx * 0.07 - PATTES[1][0], KY - 0.31 - PATTES[1][1], KZ - gy * 0.07 - PATTES[1][2]];
        }
        for (let c = 0; c < 3; c++) {
            etatChat.atteinte[i][c] = adoucir(etatChat.atteinte[i][c], cible[c], 0.4, duree);
        }
        etirer(i, etatChat.atteinte[i]);
    }

    const ferme = etatChat.dort || t % 4 < 0.12;
    for (let i = 0; i < 2; i++) {
        paupieres[i].scale.y = adoucir(paupieres[i].scale.y, ferme ? 0.08 : 1, 0.4, duree);
        iris[i].position.x = adoucir(iris[i].position.x, gx * 0.022, 0.3, duree);
        iris[i].position.y = adoucir(iris[i].position.y, gy * 0.02, 0.3, duree);
    }

    tete.rotation.y = adoucir(tete.rotation.y, etatChat.dort ? 0 : -gx * 22 * DEGRE, 0.12, duree);
    hochement.rotation.x = adoucir(hochement.rotation.x, (etatChat.dort ? 14 : gy * 12) * DEGRE, 0.12, duree);
    queue.rotation.z = Math.sin(t * (etatChat.dort ? 0.8 : 2)) * 6 * DEGRE;
}

function eclairer(nuit) {
    etatChat.nuit = nuit;
    if (nuit) {
        ambiante.color.setRGB(0.4, 0.4, 0.55);
        soleil.color.setRGB(0.2, 0.2, 0.3);
    } else {
        ambiante.color.setRGB(0.78, 0.78, 0.78);
        soleil.color.setRGB(0.26, 0.26, 0.26);
    }
    dessous.visible = nuit;
    clavier.forEach(function (piece) {
        const allumee = piece.sorte > 0.9 || (piece.sorte > 0.1 && piece.sorte < 0.3);
        if (!nuit) {
            piece.maille.material = piece.jour;
        } else {
            piece.maille.material = allumee ? lumiereClavier : toucheSombre;
        }
    });
}

let copie = new Uint8ClampedArray(0);

function dessiner(toile, vue) {
    const [x, y, largeur, hauteur] = vue;
    if (rendu.domElement.width !== toile.width || rendu.domElement.height !== toile.height) {
        rendu.setSize(toile.width, toile.height, false);
    }
    camera.setViewOffset(160, 133, x, y, largeur, hauteur);
    rendu.render(scene, camera);

    const pinceau = toile.getContext("2d", { willReadFrequently: true });
    pinceau.clearRect(0, 0, toile.width, toile.height);
    pinceau.drawImage(rendu.domElement, 0, 0);

    const l = toile.width;
    const h = toile.height;
    const image = pinceau.getImageData(0, 0, l, h);
    if (copie.length !== image.data.length) {
        copie = new Uint8ClampedArray(image.data.length);
    }
    copie.set(image.data);

    function plein(i) {
        return copie[i * 4 + 3] > 127;
    }

    for (let i = 0; i < l * h; i++) {
        if (plein(i)) {
            image.data[i * 4 + 3] = 255;
        } else if ((i % l > 0 && plein(i - 1)) || (i % l < l - 1 && plein(i + 1))
            || (i >= l && plein(i - l)) || (i < l * (h - 1) && plein(i + l))) {
            image.data.set([29, 90, 102, 255], i * 4);
        } else {
            image.data[i * 4 + 3] = 0;
        }
    }
    pinceau.putImageData(image, 0, 0);
}
