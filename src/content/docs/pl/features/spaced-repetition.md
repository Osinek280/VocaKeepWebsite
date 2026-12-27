---
title: "🧠 Powtórki w odstępach"
seoTitle: "Powtórki interwałowe FSRS w VocaKeep"
description: "Utrwalaj słówka dzięki powtórkom interwałowym FSRS. Poznaj oceny odpowiedzi, limity dzienne i ustawienia docelowej retencji w VocaKeep."
---

## Jak działa FSRS

FSRS to skrót od Free Spaced Repetition Scheduler. VocaKeep używa FSRS-6 do planowania powtórek interwałowych: szacuje, kiedy ponownie pokazać wpis na podstawie oceny odpowiedzi, czasu od ostatniej powtórki, trudności materiału i trwałości zapamiętania.

Na początku regularnej sesji pierwszeństwo mają wymagane kroki nauki. Wśród zaplanowanych powtórek aplikacja preferuje wpisy z większym ryzykiem zapomnienia. Szczegóły wpisu w **Słowniku** pokazują termin następnej powtórki.

## Co zmienia termin?

Na fiszce wybierz ocenę odpowiadającą temu, jak łatwo przypomniałeś sobie odpowiedź. **Nie wiem** oznacza brak przypomnienia, **Trudne** — przypomnienie z wysiłkiem, **Dobrze** — zwykłe przypomnienie, a **Łatwo** — odpowiedź bez wysiłku. Niektóre rundy oferują tylko dwie oceny.

Poprawna odpowiedź wpisana lub wybrana z listy otrzymuje ocenę dobrą, a błędna — ocenę braku przypomnienia. Czas odpowiedzi nie wyznacza oceny. [Odsłanianie odpowiedzi i poprawki](../answers/) działają inaczej.

## Ustaw dzienne limity

Otwórz **Profil → Ustawienia → Regularne powtórki FSRS**. Dotknij wartości, zmień ją i zapisz.

| Ustawienie          | Domyślnie | Co kontroluje                                                     |
| ------------------- | --------- | ----------------------------------------------------------------- |
| Nowe wpisy dziennie | 20        | Liczbę nowych wpisów w planie dziennym                            |
| Powtórki dziennie   | 200       | Liczbę różnych, wcześniej poznanych wpisów w planie powtórek      |
| Docelowa retencja   | 90%       | Zakładane prawdopodobieństwo przypomnienia przy kolejnej powtórce |

Limity od 0 do 9999 są wspólne dla wszystkich języków. Zero wyłącza daną część regularnej nauki. Kolejne próby tego samego wpisu nie zużywają dodatkowego miejsca w limicie powtórek. Wpis poznany dzisiaj korzysta z limitu nowych wpisów także wtedy, gdy wraca tego samego dnia.

Powtórki ponad limit nadal pozostają do wykonania. **Dodatkowe nowe wpisy** pozwalają poznawać materiał po wyczerpaniu limitu nowych wpisów.

## Dostosuj retencję

Wybierz wartość od 70% do 99%. Wyższy cel zwykle oznacza krótsze odstępy i więcej powtórek. **90%** jest celem harmonogramu, a nie wynikiem sprawdzianu.

Zmiana wpływa na kolejne planowane powtórki. Aplikacja zachowuje ustalony plan na dziś i stosuje nowy cel podczas planowania następnych odpowiedzi. Istniejące terminy nie są natychmiast przeliczane.

## Wstrzymaj powtórki wpisu

Edytuj wpis i wyłącz **Uwzględniaj w regularnych powtórkach**. Wykluczy to wpis także z **Dodatkowych nowych wpisów** i **Powtórz z wyprzedzeniem**. Historia pozostaje. Ponowne włączenie przywraca wcześniejszy termin.

Wpis nadal może trafić do [skondensowanej nauki](../focused-learning/) i [ćwiczenia pojedynczego wpisu](../practice/). Wcześniej poznany materiał może też pojawić się w treningu swobodnym.
