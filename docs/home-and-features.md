# VocaKeep • strona główna i propozycja Features

## Co wynika z porównania

| Źródło          | Co wykorzystać                                                                                                                                 | Co zmienić                                                                                                                                        |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| MyOwnVocabulary | Własny kontekst, pięć form ćwiczeń, dwa niezależne tryby nauki. W Focused learning można wrócić do sesji bez przesuwania regularnych powtórek. | Na Home pokazać efekt dla ucznia. Nazwę algorytmu FSRS zostawić na Features.                                                                      |
| web_prototype_1 | Kolejność Save → Practise → Remember i zestaw ekranów EN w src/assets/screens/en.                                                              | Długą prezentację słownika, statystyk i ustawień rozdzielić między sekcje Features. Unikać obietnicy przewidzenia dokładnego momentu zapomnienia. |
| web_prototype_2 | Dwie sytuacje użytkownika, przykłady zadań, osobna prezentacja widżetu i przypomnień.                                                          | Połączyć pytania wprowadzające z prezentacją trybów. Zastąpić makiety prawdziwymi ekranami. Pominąć dawny cennik w PLN.                           |
| VocaKeepWeb     | Zachować hero z ekranem Home, Inter, fiolet, jasne tło, nawigację i osobne Pricing.                                                            | Features i iOS są puste. Link Android otwiera ogólny sklep. Wszystkie strony mają noindex.                                                        |

## Home w obecnej wersji

1. **Practise your own vocabulary.** Własny słownik dla różnych języków. Słowa, zwroty, idiomy, zdania i liczby to typy wpisów.
2. **Three ways to practise.** Trzy przykłady z Androida pokazują wybór tłumaczenia, wpisanie tłumaczenia i wpisanie brakującego słowa. Przełącznik działa bez JavaScript.
3. **What are you studying for?** Everyday practice pokazuje regularne powtórki, a Focused learning pozwala przygotować zestaw na sprawdzian bez zmiany terminów powtórek. Linki prowadzą do /features/ do czasu przygotowania sekcji docelowych.
4. **More ways to add vocabulary** przedstawia CSV, udostępnianie z Androida oraz gotowe zestawy.
5. **Start practising with VocaKeep.** Baner z pobieraniem aplikacji i porównaniem planów nad jasną stopką.

## Propozycja rozwinięcia podglądu ćwiczeń

Zachować trzy pozycje w selektorze. Nagłówek „Explore the exercises” pozwala uniknąć sugestii, że aplikacja oferuje tylko trzy typy zadań.

| Pozycja     | Warianty w podglądzie            | Ekrany Androida              |
| ----------- | -------------------------------- | ---------------------------- |
| Translation | Choose / Type                    | CHOOSE, TYPE                 |
| In context  | Choose / Type                    | CHOOSE_MISSING, TYPE_MISSING |
| Flashcards  | Odkrycie tłumaczenia i samoocena | FLASHCARD                    |

W dwóch pierwszych pozycjach zmienia się sposób odpowiedzi na to samo pytanie. Przykład z luką wymaga odpowiedniego zdania. Dla fiszek wystarczy pokazać odsłoniętą odpowiedź z oceną. Zachować na starcie wybór tłumaczenia. Przed wdrożeniem przygotować spójne pary zrzutów i sprawdzić przełączanie klawiaturą.

## Features, od góry

H1 **How VocaKeep works**. Lead „Bring your own words, choose how to practise and see what you remember.” Pod nim zawijany spis treści z kotwicami. Kliknięcie z Home powinno prowadzić prosto do odpowiedniej sekcji.

| Sekcja i kotwica                      | Treść i demonstracja                                                                                                                                         | Ekran                                                           |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| **Build your dictionary** #dictionary | Słowa, zwroty, idiomy, zdania, liczby. Przykład z wyróżnionym fragmentem, tagi i filtry. Dodawanie ręczne, udostępnianie z Androida, zestawy startowe i CSV. | editor.png i detal dictionary.png                               |
| **Practise in context** #practice     | Pokazać ten sam zwrot jako fiszkę, wybór i wpisanie odpowiedzi oraz wybór i wpisanie luki. Zaznaczyć, że luki wymagają kontekstu.                            | flashcard-review.png, choose-translation.png i kadry exercises/ |
| **Follow your daily plan** #reviews   | Pokazać, jak odpowiedzi zmieniają terminy kolejnych powtórek FSRS. Oddzielić powtórki od nowych wpisów.                                                      | wycinek planu z daily-plan.png                                  |
| **Prepare for a test** #before-a-test | Wybrać materiał, zacząć rundę, wznowić ją i sprawdzić postęp. Wyróżnić zdanie „Your regular review dates stay the same.”                                     | focused-learning.png                                            |
| **Keep a routine** #routine           | Dzienny plan, seria dni, mapa aktywności, przypomnienia i widżet.                                                                                            | stats.png i nowy zrzut widżetu                                  |
| **Use your words offline** #offline   | Lokalny słownik, tłumaczenia wspieranych języków po pobraniu modeli, wymowa zależna od silnika Androida. Eksport CSV lub JSON z opcjonalną historią w JSON.  | packs.png i detal eksportu                                      |

Zakończenie „Ready to practise?” z tym samym CTA i odnośnikiem do Pricing co na Home. Link do polityki prywatności przy przechowywaniu danych.

## Układ i materiały

- Szerokość treści 1000–1120 px. Odstępy między sekcjami 80–96 px na desktopie i 48–56 px na telefonie. Na Features naprzemiennie tekst i ekran. Na wąskim ekranie zawsze nagłówek, opis, ilustracja.
- Zrzuty EN z pierwszego prototypu porównać z aktualną aplikacją. Zdjęcie zwykłego quizu nie pokazuje postępu Focused learning. Do tej sekcji użyć focused-learning.png. Nie umieszczać prawdziwych danych użytkowników.
- Zachować semantyczne nagłówki, widoczny fokus, tekstowe odpowiedniki ilustracji i statyczny dostęp do treści. Użyć Astro Image i leniwego ładowania poza pierwszym ekranem. Linki wewnętrzne budować przez withBase.

## Przed publikacją

- Zweryfikować dane operatora, okresy przechowywania, faktycznych dostawców i transfery danych. W src/site.ts zmienić legal.draft dopiero po weryfikacji dokumentów. Ustawić PRIVACY_POLICY_URL w konfiguracji wydania Androida.
- W sprawdzonym module Android nie znalazłem integracji Google Play Billing. Potwierdzić dostępność planów, znaczenie Lifetime, warunki próby i adres aplikacji w sklepie. Ujednolicić Hero, Pricing, regulamin i ofertę w Play. Przed zbieraniem adresów iOS opisać cel, dostawcę, okres i rezygnację.
- GA4 pozostaje wyłączone. Przed uruchomieniem wdrożyć równorzędne „Accept analytics” i „Decline”, możliwość cofnięcia zgody w stopce i blokadę tagu przed zgodą. Dopasować retencję oraz treść polityki do rzeczywistych ustawień. Sprawdzić żądania sieciowe przed zgodą, po odmowie i po wycofaniu.
- Przy Astro ClientRouter mierzyć pojedynczy page_view na widok, także po nawigacji wstecz. Unikać podwójnego pomiaru historii. Po zgodzie mierzyć play_store_click z pozycją przycisku oraz przejścia do Features i Pricing. Nie przesyłać treści słownika, parametrów zapytania ani adresów e-mail. Kliknięcie w sklep nie potwierdza instalacji.
- Przetestować linki z bazą /VocaKeepWebsite i na domenie głównej. Zmienić noindex tylko dla gotowych stron.

## Materiały do weryfikacji

Zasady przetwarzania opisują [art. 6](https://gdpr-info.eu/art-6-gdpr/), [art. 7](https://gdpr-info.eu/art-7-gdpr/) i [art. 13 RODO](https://gdpr-info.eu/art-13-gdpr/). Konfigurację sprawdzić z dokumentacją [zgód Google](https://developers.google.com/tag-platform/security/concepts/consent-mode), [cookies GA4](https://support.google.com/analytics/answer/11397207?hl=en) i [retencji GA4](https://support.google.com/analytics/answer/7667196?hl=en). Dodatkowe informacje zawierają [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), [ML Kit](https://developers.google.com/ml-kit/android-data-disclosure) i [pomoc Google Play](https://support.google.com/googleplay/answer/7018481?hl=en).
