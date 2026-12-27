---
title: "📥 Importation d'entrées"
seoTitle: "Importer du vocabulaire depuis CSV et JSON | VocaKeep"
description: "Ajoutez une feuille de calcul ou restaurez une exportation VocaKeep. révision des entrées individuelles et décidez comment gérer les doublons avant de les enregistrer."
---

## Choisissez un fichier

Accédez à **Profil → Importer des entrées** ou choisissez importer lors de la configuration. Sélectionnez une feuille de calcul CSV ou une exportation JSON depuis VocaKeep. Si le fichier ne peut pas être lu, vérifiez qu'il contient des données et utilise un format pris en charge.

Pour JSON, vérifiez la version du fichier, la date d'exportation et s'il inclut la progression. Passez directement à l'aperçu. Pour CSV, vérifiez le séparateur, l'encodage et si la première ligne contient des en-têtes.

## Mapper les colonnes CSV

Voici un exemple minimal de phrases italiennes. Enregistrez les deux lignes ci-dessous sous forme de fichier CSV UTF-8.

```text
term,translation
in ritardo,late
```

Choisissez ** Virgule ** et activez **La première ligne est un en-tête**. Faites correspondre la première colonne à **Terme** et la seconde à **Traduction**. Définissez l'italien et l'anglais comme langues par défaut et **Expression** comme type d'entrée par défaut.

- Vous pouvez également utiliser un point-virgule, une tabulation ou une barre verticale comme séparateur.
- Pour les listes mixtes, mappez la langue du terme, la langue de traduction et le type d'entrée à partir des colonnes. Utilisez le champ de signification pour les expressions idiomatiques et la valeur numérique pour les chiffres.
- Les champs facultatifs incluent une partie du discours, le statut des favoris, les balises, les contextes et les traductions de contexte. Séparez plusieurs balises par des virgules à l’intérieur d’une cellule entre guillemets.
- Pour les exemples numérotés et les fragments surlignés, [exportez un CSV](../export/) avec un exemple d'entrée et suivez sa mise en page.

## Vérifiez l'aperçu

Ouvrez **Besoin d'attention** en premier. Développez une ligne pour vérifier ses détails et ses avertissements. Désélectionnez les entrées dont vous ne voulez pas. Les lignes invalides sont ignorées. Un avertissement peut signifier que seule une partie d'une entrée, comme un contexte ou un historique d'apprentissage invalide, sera laissée de côté.

Choisissez si vous souhaitez activer des révisions régulières pour les nouvelles entrées. Avec JSON, vous pouvez conserver les paramètres d'entrée par vocabulaire du fichier. Vérifiez la valeur par défaut affichée pour les paramètres manquants. Les entrées existantes conservent leur commutateur de révision locale.

## Gérer les doublons

VocaKeep compare le terme et les deux langues, en ignorant les différences de majuscules. Un identifiant JSON correspondant peut également être lié à une entrée existante. Dans un fichier, la première correspondance valide est prioritaire. Le désélectionner ne favorisera pas une copie ultérieure.

**Sauter l'existant** conserve les entrées local et la progression inchangées. **Remplacer les existantes** met à jour les champs de saisie de vocabulaire et conserve les balises existantes. Si le terme et la traduction restent les mêmes, de nouveaux exemples valides sont ajoutés sans répéter les mêmes. Changer le terme ou la traduction peut remplacer les exemples.

> Choisissez **Importer la progression** uniquement si vous souhaitez restaurer l'historique JSON. Combiné avec l'écrasement, il peut remplacer les dates et l'historique des répétitions espacées locales. [Exporter une copie](../export/) avant de fusionner deux dictionnaires.

## Confirmez l'importation

Appuyez sur **Importer des entrées** et vérifiez les totaux pour les ajouts, les écrasements, les lignes ignorées et la progression restaurée. Vous pouvez importer un autre fichier ou revenir à votre profil. Si le dictionnaire a changé pendant l'aperçu, vérifiez à nouveau le fichier avant de l'importer.
