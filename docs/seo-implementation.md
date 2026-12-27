# SEO: wdrożone poprawki i ograniczenia

## Zakres zmian

- Język wynika z adresu strony. Usunięto przekierowania według przeglądarki i zapisanych preferencji oraz zapisywanie preferencji językowej. Przełącznik nadal działa przez zwykłe linki. Dokumentacja i opis prywatności odpowiadają temu zachowaniu.
- Pole `seoTitle` pozwala nadać tytuł wyszukiwania bez wydłużania nagłówka i nawigacji poradnika. Strona główna oraz kluczowe artykuły mają tytuły opisujące temat we wszystkich sześciu językach. Nie zmieniono istniejących adresów URL.
- Polski poradnik przeszedł korektę treści, terminologii i opisów obrazów. Przykłady obcojęzyczne na zrzutach pozostają zapisane w oryginale. Pozostałe długie tłumaczenia nadal wymagają osobnego przeglądu językowego.
- Usunięto demonstracyjne ćwiczenie HTML. Pierwsze kroki opisują BillingScreen i rzeczywistą kolejność onboardingu, a ćwiczenie ilustruje zrzut z aplikacji.
- Obrazy w Markdown mają warianty 300/600/900/1200 px, `sizes`, lazy loading i WebP. Obrazy na stronie głównej zachowują własne warianty oraz priorytet hero. Jakość kompresji wynosi 90 zamiast 100.
- Wspólny podgląd Open Graph i Twitter używa istniejącej grafiki marki z materiałów aplikacji (`design/google-play/feature-graphic-1024x500.png` w repozytorium Androida), skopiowanej bez modyfikacji do `public/brand/social-card.png`.
- Dane aplikacji zawierają link do Google Play, wydawcę i opublikowane ceny z tego samego źródła co cennik. Ceny końcowe i dostępność próby potwierdza Google Play. Dodano `WebSite`, `Organization` i okruszki `BreadcrumbList` dla poradnika.

## Code review i walidacja

Przegląd obejmuje zgodność metadanych z widoczną treścią i cennikiem, unikalność tagów, bezpieczne osadzanie JSON-LD, ścieżki z prefiksem wdrożenia, reguły indeksowania oraz zachowanie przełącznika języka. Testy sprawdzają komplet 156 stron, warianty obrazów, podglądy udostępniania i lokalne odnośniki. Widok główny oraz zrzut ćwiczenia sprawdzono w przeglądarce przy szerokości 390 px; obraz ładuje mniejszy wariant, bez poziomego przewijania. Sprawdzono też widok poradnika na komputerze.

Wyniki kontroli:

- Astro: 0 błędów, ostrzeżeń i podpowiedzi.
- Build produkcyjny i testy JavaScript: 73/73.
- Build staging pod `/VocaKeepWebsite`, reguły noindex i testy lokalizacji/SEO: 46/46.
- Testy skryptu wdrożeniowego Python: 9/9 (atrapy połączeń, bez publikacji).
- Prettier oraz `git diff --check`: bez problemów.
- Testów PHP formularzy nie uruchomiono: w środowisku nie ma polecenia `php`. Kod PHP nie był zmieniany.

Po poprawieniu ujawnionych podczas przeglądu rozbieżności dokumentacji i metadanych nie pozostały uwagi blokujące commit.

## Co wymaga danych lub konfiguracji poza kodem

1. **HTTP 429:** podczas audytu domena zwróciła limit żądań. Repozytorium nie zawiera konfiguracji globalnego zabezpieczenia hostingu; `.htaccess` pakietów steruje wyłącznie ich cache. Starszy audyt w `seo-audit-2026-12-22.md` odnotował reguły ochrony przed botami. Trzeba sprawdzić aktualne logi i ustawienia w panelu hostingu lub u operatora, w tym odpowiedzi dla zweryfikowanego Googlebota. Nie wyłączono zabezpieczeń ani nie dodano niesprawdzonych wyjątków User-Agent.
2. **Oceny aplikacji:** nie dodano fikcyjnego `review` ani `aggregateRating`. Samo poprawne JSON-LD nie spełnia jeszcze wymagań rozszerzonego wyniku aplikacji Google, który wymaga prawdziwej oceny lub recenzji. Zwykłe indeksowanie pozostaje dostępne.
3. **Pozycje, zapytania i Core Web Vitals:** wymagają danych Search Console lub pomiaru wydajności. Testy HTML nie potwierdzają pozycji ani wyników LCP/INP/CLS. Frazy w tytułach odpowiadają treści produktu; nie są wynikiem pomiaru wolumenu zapytań.

## Źródła

- [Wersje językowe i przekierowania](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
- [SEO obrazów](https://developers.google.com/search/docs/appearance/google-images)
- [Dane strukturalne aplikacji](https://developers.google.com/search/docs/appearance/structured-data/software-app)
- [Obsługiwane metatagi — brak zastosowania meta keywords](https://developers.google.com/search/docs/crawling-indexing/special-tags)
