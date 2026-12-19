# Pakiety mobilne przez Internet

## Pliki lokalne i hosting

Źródłem publikowanych pakietów jest katalog `public/packages/v1/` w tym repozytorium:

- `catalog.json` zawiera opisy pakietów, ich UUID i numery wersji (`revision`).
- `<UUID>/<revision>.json` zawiera hasła i konteksty konkretnej wersji pakietu.
- `.htaccess` ustawia rewalidację pamięci podręcznej na hostingu Apache.

Budowanie strony kopiuje te pliki do `dist/packages/v1/`. Publikacja zawartości `dist/` w `public_html/` udostępnia je aplikacji pod adresem `https://vocakeep.com/packages/v1/`. Samo budowanie nie wysyła niczego na hosting. Pakiety publikujemy razem ze stroną, bez dodatkowego przesyłania ich osobno lub edytowania JSON bezpośrednio na serwerze.

Obecny workflow GitHub Actions publikuje stronę na GitHub Pages. Nie wdraża jej na hosting SEOhost obsługujący `vocakeep.com`; publikację `dist/` na tym hostingu trzeba wykonać w ramach wdrożenia strony.

## Aktualizacja istniejącego pakietu

1. W `public/packages/v1/<UUID>/` skopiuj obecną wersję, np. `1.json`, do nowego pliku `2.json` i edytuj jego treść. Zachowuj UUID istniejących haseł i kontekstów.
2. W lokalnym `public/packages/v1/catalog.json` zwiększ `revision` tego pakietu do `2`. Zaktualizuj opis, liczbę haseł, przykładowe hasła i pozostałe metadane, jeżeli zmieniły się wraz z treścią. Zmiana samych metadanych również wymaga zwiększenia `revision`.
3. Zachowaj wcześniejsze pliki wersji w `public/`. Nie nadpisuj treści już opublikowanej wersji i nie zmniejszaj `revision`.
4. Sformatuj zmienione pliki i sprawdź stronę:

   ```powershell
   npx prettier public/packages/v1 --write
   npm test
   ```

5. Opublikuj stronę z wygenerowanego `dist/` na hostingu `vocakeep.com`. Zachowaj wszystkie wersje pakietów zawarte w `dist/packages/`. W procesie wdrożenia najpierw udostępnij nowe pliki treści, a następnie katalog, aby nie wskazywał jeszcze niedostępnych plików. Jest to część publikacji strony.
6. Sprawdź odpowiedzi HTTP 200 dla `https://vocakeep.com/packages/v1/catalog.json` i pliku nowej wersji. Wyjdź z ekranu gotowych pakietów w aplikacji, wejdź ponownie i otwórz zmieniony pakiet.

Starsze pliki mogą być potrzebne urządzeniom z zapisanym wcześniejszym katalogiem. Przy publikacji całej strony nie usuwaj katalogów `api/` ani innych plików serwera, które nie pochodzą z `dist/`.

## Dodanie nowego pakietu

1. Wygeneruj nowy UUID pakietu.
2. Dodaj plik `public/packages/v1/<nowy-UUID>/1.json` w formacie istniejącego pakietu.
3. Dodaj odpowiadający mu wpis w lokalnym `catalog.json` z `revision: 1`, zgodnymi językami i liczbą haseł oraz kompletem lokalizacji.
4. Przeprowadź formatowanie, sprawdzenie i publikację strony tak samo jak przy aktualizacji.

Opcjonalny skrypt `scripts/prepare-packages.mjs` umożliwia przygotowanie plików w `public/packages/v1/` z osobnego katalogu źródłowego zawierającego `catalog.json` i pliki `<UUID>.json`, np. ze startowych zasobów aplikacji. Nie jest wymagany przy bezpośredniej pracy w lokalnym `public/` i nie wysyła plików na serwer. Skrypt sprawdza UUID, numery wersji i zgodność nagłówków; pełną walidację haseł wykonuje aplikacja. Samo `npm test` nie zastępuje walidacji danych pakietu w aplikacji.

## Pobieranie i praca offline

Aplikacja pobiera katalog przy wejściu na ekran gotowych pakietów. Zawartość wybranego pakietu pobiera przy jego otwarciu, jeżeli tej wersji nie ma jeszcze na urządzeniu. Wskaźnik ładowania listy jest wyświetlany pod nagłówkiem, wyszukiwarką i filtrami.

Katalog i otwarte pakiety są zapisywane lokalnie. Bez połączenia aplikacja korzysta z ostatniego poprawnego katalogu; przy pierwszym uruchomieniu dostępny jest pakiet startowy dołączony do aplikacji. Niepobrany wcześniej pakiet wymaga połączenia. Dane są walidowane przed zapisem. Limity pobierania: katalog 2 MiB, pojedynczy pakiet 10 MiB.

Aktualizacja pakietu nie zmienia wpisów już dodanych do prywatnego słownika ani postępu nauki. Dodawanie i aktualizacja treści w obsługiwanym formacie nie wymagają nowej wersji aplikacji. Zmiana formatu (`schemaVersion`) wymaga zgodności z aplikacją.

## Pierwsze wdrożenie

Pakiety zostały początkowo przesłane osobno na hosting, aby sprawdzić pobieranie przez HTTPS przed publikacją całej strony. To jednorazowe uruchomienie; kolejne wersje publikujemy wraz ze stroną z lokalnego `public/` przez `dist/`.

Przed wydaniem aplikacji z pobieraniem upewnij się, że pliki są dostępne na `vocakeep.com`. Dotychczas zainstalowana aplikacja korzystająca wyłącznie z zasobów APK wymaga jednej aktualizacji dodającej obsługę pobierania.

Dane dostępowe hostingu nie należą do publicznych plików ani kodu aplikacji.
