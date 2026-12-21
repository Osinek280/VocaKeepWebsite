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
2. **Explore the exercises.** Trzy grupy prezentują pięć typów zadań na zrzutach z Androida. Przełączniki działają bez JavaScript.
3. **What are you studying for?** Everyday practice pokazuje regularne powtórki, a Focused learning pozwala przygotować zestaw na sprawdzian bez zmiany terminów powtórek. Linki prowadzą do /features/ do czasu przygotowania sekcji docelowych.
4. **Make it easier to get back to studying.** Dwie karty pokazują widżet Androida i przykładowe powiadomienie o powtórkach.
5. **More ways to add vocabulary** przedstawia CSV, udostępnianie z Androida oraz gotowe zestawy.
6. **Start practising with VocaKeep.** Baner z pobieraniem aplikacji i porównaniem planów nad jasną stopką.

## Podgląd ćwiczeń na Home

| Pozycja     | Warianty w podglądzie            | Ekrany Androida              |
| ----------- | -------------------------------- | ---------------------------- |
| Translation | Choose / Type                    | CHOOSE, TYPE                 |
| In context  | Choose / Type                    | CHOOSE_MISSING, TYPE_MISSING |
| Flashcards  | Odkrycie tłumaczenia i samoocena | FLASHCARD                    |

Domyślnie widać wybór tłumaczenia „der Bahnhof”. W grupie In context użytkownik uzupełnia idiom „break the ice”. W obu grupach zmienia się sposób odpowiedzi na to samo pytanie. Każda zachowuje ostatni wybór podczas przełączania grup. Fiszka pokazuje odsłoniętą odpowiedź z przyciskami samooceny.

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
- Wdrożono GA4 za zgodą: równorzędne przyciski akceptacji i odmowy, ustawienia cookies w stopce oraz blokadę tagu przed zgodą. Pomiar działa wyłącznie na produkcji. W GA4 wyłączono pomiar zaawansowany, ustawiono retencję użytkowników i zdarzeń na 2 miesiące oraz wyłączono jej przedłużanie. Po publikacji sprawdzić żądania sieciowe przed zgodą, po odmowie i po wycofaniu oraz raport czasu rzeczywistego.
- Astro ClientRouter mierzy pojedynczy page_view na widok, także po nawigacji wstecz. Po zgodzie mierzone są play_store_click z pozycją przycisku oraz form_success z typem formularza. Przejścia do Features i Pricing są widoczne jako odsłony. Parametry zapytania, fragmenty URL i treści formularzy nie są przesyłane. Kliknięcie w sklep nie potwierdza instalacji, a wysłanie formularza iOS nie potwierdza zapisu na listę.
- Przetestować linki z bazą /VocaKeepWebsite i na domenie głównej. Zmienić noindex tylko dla gotowych stron.

## Materiały do weryfikacji

Zasady przetwarzania opisują [art. 6](https://gdpr-info.eu/art-6-gdpr/), [art. 7](https://gdpr-info.eu/art-7-gdpr/) i [art. 13 RODO](https://gdpr-info.eu/art-13-gdpr/). Konfigurację sprawdzić z dokumentacją [zgód Google](https://developers.google.com/tag-platform/security/concepts/consent-mode), [cookies GA4](https://support.google.com/analytics/answer/11397207?hl=en) i [retencji GA4](https://support.google.com/analytics/answer/7667196?hl=en). Dodatkowe informacje zawierają [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages), [ML Kit](https://developers.google.com/ml-kit/android-data-disclosure) i [pomoc Google Play](https://support.google.com/googleplay/answer/7018481?hl=en).
