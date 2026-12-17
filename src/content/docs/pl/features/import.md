---
title: "📥 Importowanie wpisów"
description: "Dodaj arkusz kalkulacyjny lub przywróć eksport VocaKeep. powtórkę poszczególnych wpisów i zdecyduj, jak postępować z duplikatami przed zapisaniem."
---

## Wybierz plik

Przejdź do **Profil → Importuj wpisy** lub wybierz opcję importu podczas konfiguracji. Wybierz arkusz kalkulacyjny CSV lub eksport JSON z VocaKeep. Jeśli pliku nie można odczytać, sprawdź, czy zawiera dane i czy ma obsługiwany format.

W przypadku JSON sprawdź wersję pliku, datę eksportu i czy uwzględnia postęp. Przejdź bezpośrednio do podglądu. W przypadku pliku CSV sprawdź separator, kodowanie i czy pierwszy wiersz zawiera nagłówki.

## Mapuj kolumny CSV

Oto minimalny przykład zwrotów włoskich. Zapisz dwie linie poniżej jako plik CSV w formacie UTF-8.

```text
term,translation
in ritardo,late
```

Wybierz **Przecinek** i włącz **Pierwszy wiersz to nagłówek**. Dopasuj pierwszą kolumnę do **Hasło**, a drugą do **Tłumaczenie**. Ustaw włoski i angielski jako języki domyślne oraz **Wyrażenie** jako domyślny typ wpisu.

- Jako separatora możesz także użyć średnika, tabulatora lub pionowej kreski.
- W przypadku list mieszanych zmapuj termin język, język tłumaczenia i typ wpisu z kolumn. Użyj pola znaczenia dla idiomów i wartości liczbowej dla cyfr.
- Pola opcjonalne obejmują część mowy, status ulubionych, tagi, konteksty i tłumaczenia kontekstowe. Oddziel poszczególne tagi przecinkami w komórce w cudzysłowie.
- W przypadku ponumerowanych przykładów i wyróżnionych fragmentów [wyeksportuj plik CSV](../export/) z przykładowym hasłem słownictwa i postępuj zgodnie z jego układem.

## Sprawdź podgląd

Najpierw otwórz **Wymaga uwagi**. Rozwiń wiersz, aby sprawdzić jego szczegóły i ostrzeżenia. Usuń zaznaczenie wpisów, których nie chcesz. Nieprawidłowe wiersze są pomijane. Ostrzeżenie może oznaczać, że tylko część wpisu, na przykład kontekst lub nieprawidłowa historia uczenia się, zostanie pominięta.

Wybierz, czy chcesz włączyć regularne powtórki dla nowych wpisów. Dzięki JSON możesz zachować ustawienia wpisów dla poszczególnych słowników w pliku. Sprawdź wyświetlane ustawienia domyślne pod kątem brakujących ustawień. Istniejące wpisy zachowują swoje lokalne przełączniki sesji powtórzeń.

## Obsługa duplikatów

VocaKeep porównuje termin i oba języki, ignorując różnice w wielkości liter. Pasujący identyfikator JSON może również zawierać link do istniejącego wpisu. Wewnątrz pliku pierwszeństwo ma pierwsze prawidłowe dopasowanie. Odznaczenie go nie spowoduje wypromowania późniejszego duplikatu.

**Pomiń istniejące** powoduje, że wpisy lokalnego słownictwa i postępy pozostają niezmienione. **Nadpisz istniejące** aktualizuje pola wprowadzania słownictwa i zachowuje istniejące znaczniki. Jeśli termin i tłumaczenie pozostaną takie same, dodane zostaną nowe, ważne przykłady, bez powtarzania identycznych. Zmiana terminu lub tłumaczenia może zastąpić przykłady.

> Wybierz **Importuj postęp nauki** tylko jeśli chcesz przywrócić historię JSON. W połączeniu z nadpisywaniem może zastąpić lokalne daty powtórzeń i historię. [Eksportuj kopię](../export/) przed połączeniem dwóch słowników.

## Potwierdź import

Naciśnij **Importuj wpisy** i sprawdź sumy dodane, nadpisane, pominięte wiersze i przywrócony postęp. Możesz zaimportować kolejny plik lub wrócić do swojego profilu. Jeśli słownik zmienił się podczas podglądu, sprawdź plik ponownie przed importem.
