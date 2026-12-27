---
title: "📥 Importowanie wpisów"
seoTitle: "Import słówek z CSV i kopii JSON | VocaKeep"
description: "Importuj słówka z CSV lub przywróć kopię JSON VocaKeep. Dopasuj kolumny, sprawdź duplikaty i wybierz, czy przywrócić postęp nauki."
---

## Wybierz plik

Otwórz **Profil → Importuj wpisy** lub wybierz import podczas konfiguracji. Wskaż arkusz CSV albo eksport JSON z VocaKeep. Jeśli pliku nie można odczytać, sprawdź jego format i zawartość.

Dla JSON sprawdź wersję pliku, datę eksportu i obecność postępu nauki, a następnie przejdź do podglądu. Dla CSV wybierz separator, kodowanie i ustawienie nagłówka w pierwszym wierszu.

## Dopasuj kolumny CSV

Minimalny przykład dla włoskich wyrażeń wygląda tak. Zapisz te wiersze jako plik CSV w kodowaniu UTF-8.

```text
term,translation
in ritardo,late
```

Wybierz **Przecinek** i włącz **Pierwszy wiersz to nagłówek**. Przypisz pierwszą kolumnę do **Hasło**, a drugą do **Tłumaczenie**. Ustaw włoski i angielski jako języki domyślne oraz **Wyrażenie** jako domyślny typ wpisu.

- Separatorem może być też średnik, tabulator lub pionowa kreska.
- Przy listach mieszanych przypisz język hasła, język tłumaczenia i typ wpisu do kolumn. Dla idiomów użyj pola znaczenia, a dla liczebników — wartości liczbowej.
- Opcjonalne pola obejmują część mowy, ulubione, tagi, konteksty i ich tłumaczenia. Kilka tagów w jednej komórce oddziel przecinkami i ujmij komórkę w cudzysłów.
- Aby sprawdzić układ numerowanych przykładów i zaznaczeń, [wyeksportuj CSV](../export/) z przykładowym wpisem i użyj go jako wzoru.

## Sprawdź podgląd

Zacznij od **Wymaga uwagi**. Rozwiń wiersz, aby zobaczyć szczegóły i ostrzeżenia. Odznacz wpisy, których nie chcesz dodawać. Nieprawidłowe wiersze są pomijane. Ostrzeżenie może dotyczyć tylko części wpisu, np. kontekstu lub nieprawidłowej historii nauki.

Wybierz ustawienia regularnych powtórek dla nowych wpisów. W JSON możesz zachować indywidualne ustawienia z pliku. Sprawdź też wartości domyślne używane wtedy, gdy danych brakuje. Istniejące wpisy zachowują lokalne ustawienie włączenia powtórek.

## Obsłuż duplikaty

VocaKeep porównuje hasło i oba języki bez rozróżniania wielkości liter. Zgodny identyfikator JSON może również wskazać istniejący wpis. W pliku liczy się pierwsze prawidłowe dopasowanie; jego odznaczenie nie wybiera automatycznie późniejszego duplikatu.

**Pomiń istniejące** zachowuje lokalne wpisy i postęp. **Nadpisz istniejące** aktualizuje pola, zachowując istniejące tagi. Jeśli hasło i tłumaczenie się nie zmieniają, nowe poprawne przykłady są dodawane bez powielania identycznych. Zmiana hasła lub tłumaczenia może zastąpić przykłady.

> Włącz **Importuj postęp nauki**, tylko jeśli chcesz przywrócić historię z JSON. Nadpisanie może zastąpić lokalne terminy i historię powtórek. [Wyeksportuj kopię](../export/) przed łączeniem słowników.

## Potwierdź import

Dotknij **Importuj wpisy** i sprawdź liczbę dodanych, nadpisanych i pominiętych wierszy oraz przywrócony postęp. Możesz wskazać kolejny plik lub wrócić do Profilu. Jeśli słownik zmienił się podczas podglądu, ponownie sprawdź plik przed importem.
