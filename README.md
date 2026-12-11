# bl0b

Interaktywna tapeta Web dla Wallpaper Engine. Przesuń kursor po bryle, żeby wywołać sprężystą falę. W ustawieniach możesz zmienić kolor, włączyć reakcję na muzykę i dostosować siłę obu efektów.

![Podgląd tapety bl0b](preview.png)

## Instalacja i aktualizacje

W folderze `wallpaper_engine\projects\myprojects` otwórz terminal i wykonaj polecenie

```powershell
git clone https://github.com/piasek231/bl0b-wallpaper.git bl0b
```

Otwórz projekt **bl0b** w edytorze Wallpaper Engine. Aby pobrać aktualizacje, uruchom w folderze `myprojects\bl0b` polecenie `git pull --ff-only`, a następnie ponownie załaduj tapetę.

Możesz też pobrać ZIP z GitHuba i rozpakować go tak, aby plik `project.json` znajdował się bezpośrednio w `myprojects\bl0b`. Zwykła przeglądarka wyświetli animację i falę. Obsługę dźwięku systemowego i panel właściwości zapewnia Wallpaper Engine.

## Jeden akcent dla tapety, Windows i Steam

1. Zapisz dotychczasowy kolor Windows, jeśli chcesz móc do niego wrócić. Wallpaper Engine ostrzega, że poprzedni kolor trzeba przywrócić ręcznie.
2. W Wallpaper Engine otwórz **Ustawienia → Ogólne → Dostosuj kolor interfejsu systemu Windows** i wybierz **Kolor akcentu**. To ustawienie globalne może też działać z innymi tapetami.
3. W Millennium pozostaw domyślny kolor systemowy. W **Themes → bl0b → Configure → General** włącz **Use Windows accent**.
4. Od tej chwili używaj pola **Kolor akcentu** w bl0b. Domyślny fiolet to `#8858E1`. Jeśli Windows już zmienił akcent, a Steam wciąż pokazuje stary, przeładuj interfejs Steam. Motyw odczytuje kolor dostarczony przez Millennium.

## Ruch

- **Fala kursora** jest domyślnie włączona. Przeciągnij wskaźnik przez jasną krawędź bez klikania. **Siła fali** steruje ugięciem i sprężystym odbiciem.
- **Nagrywanie audio** to wbudowany przełącznik Wallpaper Engine. Włącz go osobno na każdym monitorze. Bas rozszerza bryłę, a średnie tony rozjaśniają refleks. **Czułość dźwięku** reguluje oba efekty. Przy 0 reakcja zanika. Tapeta korzysta z pasm głośności przekazanych przez Wallpaper Engine. Nie zapisuje dźwięku.
- Przy braku reakcji sprawdź domyślne urządzenie odtwarzania i reguły pauzy Wallpaper Engine. Zmaksymalizowane aplikacje mogą zatrzymywać animację.
- Pełen cykl trwa 16 sekund. Animacja respektuje limit klatek Wallpaper Engine. Przy 15 FPS kolejne klatki dzieli około 67 ms, przy 60 FPS około 17 ms.

## Testy i źródła

Uruchom `node test.cjs` w katalogu projektu. Testy nie wymagają dodatkowych pakietów. Plik `vortex.js` zawiera grafikę PNG zakodowaną jako data URL, dzięki czemu lokalny plik HTML może przetwarzać ją bez serwera. Kontur, tekstura i funkcja ruchu pochodzą z [motywu bl0b](https://github.com/piasek231/bl0b/tree/6d8d71aba1683d1385f2be1eb8ced0ea34b8f49d).
