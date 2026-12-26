<div align="center">

# Chat de bureau

Un petit chat en pixels qui reste sur ton écran et tape en même temps que toi.

<img src="docs/chat.gif" alt="Le chat qui tape sur son clavier" width="600">

[Télécharger](../../releases/latest)

</div>

## Ce qu'il fait

- Il étire ses pattes jusqu'à la touche que tu viens d'appuyer
- Il a sa propre souris et suit la tienne des yeux
- Il cligne des yeux, remue la queue et s'endort après 20 secondes sans rien faire
- Il se déplace à la souris et reste toujours au premier plan
- Tu peux le peindre toi-même

Tous les réglages sont dans le menu du clic droit.

## Les pelages

<img src="docs/pelages.png" alt="Les 8 pelages : gris, smoking, roux, blanc, calico, noir, siamois, tigré">

Il y a aussi 5 couleurs d'yeux et 4 tailles de pixels.

## Mode nuit

<div align="center">
<img src="docs/nuit.gif" alt="Le chat en mode nuit avec son clavier allumé" width="600">
</div>

Le clavier s'allume, en arc-en-ciel ou dans la couleur de ton choix.

## Installation

Les fichiers sont dans les [releases](../../releases/latest). Java n'a pas besoin d'être installé.

**Windows**

1. Extrais tout le zip.
2. Double-clique sur `ChatBureau.exe`.
3. Si Windows affiche un avertissement : « Informations complémentaires » puis « Exécuter quand même ».

**Mac** (version pas encore testée sur une vraie machine)

1. Prends le fichier qui correspond à ta puce (Apple ou Intel) et ouvre-le.
2. Glisse `ChatBureau` dans Applications.
3. S'il est bloqué : Réglages Système, « Confidentialité et sécurité », « Ouvrir quand même ».
4. Autorise-le dans « Accessibilité » et « Surveillance de l'entrée », puis relance-le.

## Vie privée

L'application lit le clavier et la souris pour s'animer. Elle n'enregistre pas ce que tu tapes et n'envoie rien sur internet. Elle écrit seulement tes réglages dans `.chat-bureau.properties`.

## Lancer le code

Il faut Java 17 ou plus et Maven.

```bash
cd chat
mvn javafx:run
```

| Fichier | Rôle |
|---|---|
| `Chat.java` | la fenêtre, les animations et le menu |
| `Apparence.java` | les pelages, les yeux, la peinture et la sauvegarde |
| `Clavier.java` | la position de chaque touche |
| `lanceur.c` | le `.exe` pour Windows |
| `convertir.py` | transforme les modèles 3D en `models.bin` |

## Le site

<img src="docs/site.png" alt="Le site du chat de bureau">

Il est en HTML, CSS et JavaScript, avec three.js pour le chat en 3D, en français et en anglais.

## Crédits

Le modèle 3D du chat et ses textures sont de moi.

- Clavier : [Low profile mechanical keyboard](https://free3d.com/3d-model/low-profile-mechanical-keyboard-337074.html) par datsketch (Free3D, Personal Use License)
- Souris : [3D mouse](https://free3d.com/3d-model/3d-mouse-39684.html) par sabasti (Free3D, Personal Use License)
- [JNativeHook](https://github.com/kwhat/jnativehook), [OpenJFX](https://openjfx.io), [three.js](https://threejs.org)
- Polices Instrument Sans et Pixelify Sans
