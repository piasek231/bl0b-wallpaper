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
3. W Millennium pozostaw domyślny kolor systemowy. W **Themes → Soft Blue → Configure → General** włącz **Use Windows accent**.
4. Od tej chwili używaj pola **Kolor akcentu** w bl0b. Domyślne złoto to `#F6BF58`. Jeśli Windows już zmienił akcent, a Steam wciąż pokazuje stary, przeładuj interfejs Steam. Motyw odczytuje kolor dostarczony przez Millennium.

## Ruch

- **Fala kursora** jest domyślnie włączona. Przeciągnij wskaźnik przez jasną krawędź bez klikania. **Siła fali** steruje ugięciem i sprężystym odbiciem.
- **Reakcja na dźwięk** jest domyślnie wyłączona. Włącz ją i odtwórz muzykę. Bas rozszerza bryłę, a średnie tony rozświetlają refleks. **Czułość dźwięku** reguluje oba efekty. Jeśli brakuje reakcji, sprawdź urządzenie nagrywania dźwięku w ustawieniach Wallpaper Engine i reguły pauzy.
- Oba suwaki zaczynają od 50. Przy zerze pozostaje bazowa animacja danego efektu bez dodatkowego impulsu. Wyłącz oba przełączniki, aby zobaczyć samą pętlę Steam.
