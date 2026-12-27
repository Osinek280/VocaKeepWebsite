---
title: "📥 Vokabeleinträge importieren"
seoTitle: "Vokabeln aus CSV und JSON importieren | VocaKeep"
description: "Fügen Sie eine Tabelle hinzu oder stellen Sie einen VocaKeep-Export wieder her. Machen Sie in einer räumlichen Wiederholungssitzung einzelne Vokabeleinträge und entscheiden Sie vor dem Speichern, wie mit Duplikaten umgegangen werden soll."
---

## Wählen Sie eine Datei

Gehen Sie zu **Profil → Einträge importieren** oder wählen Sie während des Setups „Importieren“. Wählen Sie eine CSV-Tabelle oder einen JSON-Export von VocaKeep. Wenn die Datei nicht gelesen werden kann, überprüfen Sie, ob sie Daten enthält und ein unterstütztes Format verwendet.

Überprüfen Sie bei JSON die Dateiversion, das Exportdatum und ob der Fortschritt darin enthalten ist. Springen Sie direkt zur Vorschau. Überprüfen Sie bei CSV das Trennzeichen, die Kodierung und ob die erste Zeile Überschriften enthält.

## CSV-Spalten zuordnen

Hier ist ein Minimalbeispiel für italienische Phrasen. Speichern Sie die beiden Zeilen unten als UTF-8-CSV-Datei.

```text
term,translation
in ritardo,late
```

Wählen Sie **Komma** und aktivieren Sie **Erste Zeile ist eine Kopfzeile**. Ordnen Sie die erste Spalte **Begriff** und die zweite Spalte **Übersetzung** zu. Legen Sie Italienisch und Englisch als Standardsprachen und **Ausdruck** als Standardtyp für Vokabeleinträge fest.

- Sie können als Trennzeichen auch ein Semikolon, einen Tabulator oder einen vertikalen Balken verwenden.
- Ordnen Sie bei gemischten Listen die Begriffssprache, die Übersetzungssprache und den Vokabeleintragstyp aus Spalten zu. Verwenden Sie das Bedeutungsfeld für Redewendungen und den Zahlenwert für Ziffern.
- Zu den optionalen Feldern gehören Wortart, Favoritenstatus, Tags, Kontexte und Kontextübersetzungen. Trennen Sie mehrere Tags durch Kommas innerhalb einer Zelle in Anführungszeichen.
- Für nummerierte Beispiele und hervorgehobene Fragmente [exportieren Sie eine CSV-Datei](../export/) mit einem Beispielvokabeleintrag und befolgen Sie deren Layout.

## Überprüfen Sie die Vorschau

Öffnen Sie zuerst **Benötigte Aufmerksamkeit**. Erweitern Sie eine Zeile, um deren Details und Warnungen zu überprüfen. Deaktivieren Sie Vokabeleinträge, die Sie nicht benötigen. Ungültige Zeilen werden übersprungen. Eine Warnung kann bedeuten, dass nur ein Teil eines Vokabeleintrags, beispielsweise ein Kontext oder ein ungültiger Lernverlauf, weggelassen wird.

Wählen Sie aus, ob regelmäßige Wiederholungssitzungen für neue Vokabeleinträge aktiviert werden sollen. Mit JSON können Sie die Vokabulareintragseinstellungen der Datei beibehalten. Überprüfen Sie die angezeigte Standardeinstellung auf fehlende Einstellungen. Vorhandene Vokabulareinträge behalten ihren lokalen Wiederholungssitzungsschalter bei.

## Behandeln Sie Duplikate

VocaKeep vergleicht den Begriff und beide Sprachen und ignoriert dabei Unterschiede in der Groß- und Kleinschreibung. Ein passender JSON-Bezeichner kann auch auf einen vorhandenen Vokabulareintrag verweisen. Innerhalb einer Datei hat die erste gültige Übereinstimmung Vorrang. Wenn Sie die Option deaktivieren, wird kein späteres Duplikat heraufgestuft.

**Vorhandene überspringen** behält lokale Vokabulareinträge und den Fortschritt bei. **Vorhandene überschreiben** aktualisiert Vokabel-Eingabefelder und behält vorhandene Tags bei. Bleiben Begriff und Übersetzung gleich, werden neue gültige Beispiele hinzugefügt, ohne identische zu wiederholen. Durch eine Änderung des Begriffs oder der Übersetzung können die Beispiele ersetzt werden.

> Wählen Sie **Lernfortschritt importieren** nur, wenn Sie den JSON-Verlauf wiederherstellen möchten. In Kombination mit Überschreiben kann es örtlich beabstandete Wiederholungsdaten und -historien ersetzen. [Exportieren Sie eine Kopie](../export/), bevor Sie zwei Wörterbücher zusammenführen.

## Bestätigen Sie den Import

Tippen Sie auf **Einträge importieren** und überprüfen Sie die Gesamtsummen auf Hinzufügungen, Überschreibungen, übersprungene Zeilen und wiederhergestellten Fortschritt. Sie können eine andere Datei importieren oder zu Ihrem Profil zurückkehren. Wenn sich das Wörterbuch während der Vorschau geändert hat, überprüfen Sie die Datei vor dem Import erneut.
