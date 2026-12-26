# Dokumenty VocaKeep — 22 grudnia 2026

Polityka prywatności i regulamin obejmują przede wszystkim aplikację Android,
a także stronę, formularz kontaktowy i listę oczekujących na iOS. Wspólne
komponenty stron zapewniają tę samą treść dla odnośników otwieranych z aplikacji.
Zmiany obejmują sześć wersji językowych; polski tekst poprawiono również pod
kątem błędów wcześniejszego tłumaczenia.

Po uwagach właściciela skrócono dokumenty do krótkich sekcji tematycznych,
inspirując się układem [polityki Luna](https://lunabudgeting.com/privacy-policy).
Angielska polityka ma około 694 słów zamiast 1479, a regulamin około 555 zamiast
1050 (bez wspólnych danych kontaktowych). Usunięto szczegółowy opis implementacji,
zachowując zakres danych, cele i podstawy prawne, retencję, zgody, odbiorców,
transfery oraz prawa użytkownika. Polski zapis o dostępie bezterminowym Lifetime
przyjęto w treści podanej przez właściciela. Odpowiednio zmieniono FAQ cennika;
dopisek o cenach rozróżnia konta Google Play rozliczane w USD i pozostałe waluty.

## Ustalenia

- Usługodawca i administrator: Norbert Osiński On-Tech, NIP 8781715599,
  ul. Wypoczynkowa 14, 42-480 Poręba. Adres znaleziony w
  [Monitorze Firm](https://monitorfirm.pb.pl/firma/norbert-osinski-on-tech/)
  i potwierdzony przez właściciela. Telefon potwierdzony przez właściciela:
  +48 790 255 155. Kontakt: contact@vocakeep.com; prywatność: privacy@vocakeep.com.
- Właściciel potwierdził hosting i pocztę SEOhost, aktywny adres privacy@,
  miesięczne i roczne subskrypcje, czternastodniowy okres próbny, zakup dożywotni
  oraz dwunastomiesięczną retencję zdarzeń PostHog.
- Kod Androida: dane słownika na urządzeniu, kopia Android, eksport,
  tłumaczenie ML Kit, systemowa synteza mowy, pobieranie pakietów z vocakeep.com,
  opcjonalny PostHog EU, Google Play Billing. `minSdk = 24`; uprawnienie do
  płatnych funkcji wymaga ponownego sprawdzenia online po 24 godzinach również
  dla zakupu dożywotniego (`billing/AccessPolicy.kt`).
- Kod strony: GA4 uruchamiane po zgodzie na produkcji; brak przesyłania treści
  formularzy do GA4; ustawienia zgody ważne 180 dni; wybór języka zapamiętywany
  oddzielnie. Brevo obsługuje formularz kontaktowy i zapis z potwierdzeniem email.
- Dokumentacja hostingu potwierdza Cloudflare DNS w trybie DNS only, bez proxy.
  Dane dostępowe nie zostały skopiowane do dokumentów ani kodu strony.

## Logi hostingu

Właściciel potwierdził, że nie zmieniał ustawień retencji SEOhost. Udostępniony
plik konfiguracyjny nie zawiera informacji o rotacji logów. Publiczne dokumenty
SEOhost opisują przetwarzanie logów, ale nie udało się potwierdzić konkretnej
domyślnej liczby dni dla serwera h56. Nie wpisano więc domniemanego terminu
24 godzin, 30 dni ani innej liczby. Polityka podaje cel i kryteria retencji:
obsługa techniczna i wyjaśnianie incydentów, a dla zapisów dotyczących konkretnego
sporu — jego zakończenie i przedawnienie roszczeń. Ustalenie dokładnej rotacji
wymaga informacji z panelu hostingu lub od SEOhost. Ten przegląd nie zmieniał
ustawień usług ani nie weryfikował retencji w panelach dostawców.

## Podstawy przeglądu

- [RODO, w szczególności art. 6 i 12–22](https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=PL).
- [Ustawa o świadczeniu usług drogą elektroniczną, art. 5 i 8](https://eli.gov.pl/api/acts/DU/2024/1513/text/O/D20241513.pdf).
- [Ustawa o prawach konsumenta](https://eli.gov.pl/api/acts/DU/2024/1796/text.html),
  w szczególności informacje przedumowne, reklamacje, odstąpienie i zgodność usług cyfrowych.
- [UOKiK: termin odstąpienia](https://prawakonsumenta.uokik.gov.pl/prawo-odstapienia-od-umowy/terminy-odstapienie/)
  i [skutki odstąpienia](https://prawakonsumenta.uokik.gov.pl/prawo-odstapienia-od-umowy/skutek/).
- [Prawo komunikacji elektronicznej, art. 398–399](https://isap.sejm.gov.pl/isap.nsf/download.xsp/WDU20240001221/O/D20241221.pdf).
- [Google ML Kit: ujawnienie przetwarzanych danych](https://developers.google.com/ml-kit/android-data-disclosure).
- [PostHog: przechowywanie danych](https://posthog.com/docs/privacy/data-storage).
- [Google: podstawy transferów międzynarodowych](https://business.safety.google/adsdatatransfers/)
  i [PostHog: wzór DPA i zabezpieczenia transferów](https://posthog.com/dpa).
- [SEOhost: polityka prywatności](https://seohost.pl/polityka-prywatnosci).

Publikacja na serwerze i konfiguracja usług pozostają osobnymi czynnościami.
