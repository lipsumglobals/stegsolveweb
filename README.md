# StegSolveWeb

Анализ изображений и битовых плоскостей прямо в браузере. Без установки и загрузки файлов на сервер.  
Image and bit-plane inspection in your browser. No installation or uploads.

[Русский](#русский) · [English](#english) · [Демо / Demo](#demo)

## Demo

Эту PNG-картинку сохранил сам StegSolveWeb после выбора **RGB, бит 7** для аватарки `lipsumglobals`. Это вид старшего бита RGB, не найденное сообщение.  
This is the actual PNG saved by StegSolveWeb after choosing the highest RGB bit for the sample avatar.

![Результат StegSolveWeb: старший совмещённый RGB-бит аватарки, 460 × 460](docs/avatar-rgb-b7.png)

[Скриншот приложения / Full app screenshot](docs/stegsolve-preview.png)

### Как открыть слой и скачать ZIP / Layer preview and ZIP export

![Демо StegSolveWeb: галерея слоёв, просмотр слоя и скачивание ZIP](docs/stegsolve-demo.gif)

[Скачать ролик MP4 / Download the MP4](docs/stegsolve-demo.mp4)

## Русский

1. Открой `index.html` в браузере или размести корень проекта на GitHub Pages.
2. Перетащи изображение в «Вход», выбери файл или вставь его из буфера.
3. Нажми **Все слои** в панели «Выход». В галерее 32 отдельные плоскости R, G, B и Alpha и 8 совмещённых RGB. **b0** — младший бит, **b7** — старший. Нажатие на превью открывает слой в «Выходе», где его можно увеличить.
4. **Скачать все · ZIP** сохраняет 40 PNG с исходным разрешением. Имя архива содержит название изображения и местное время начала экспорта, например `аватар-layers-2026-12-13_20-00-13.zip`. Упаковку можно отменить; закрытие галереи отменяет незавершённый экспорт.

Другие режимы: отдельные каналы, инверсия, градации серого, XOR и цветовые карты. Панель извлечения LSB показывает результаты в HEX и ASCII. При превышении лимита ZIP галерея и сохранение отдельных слоёв остаются доступны.

**Клавиши:** `←` / `→` режимы · `+` / `−` масштаб · `0` масштаб 1:1 · `Ctrl / ⌘ + V` вставка · `Esc` закрыть окно.

## English

1. Open `index.html` directly or host the project root on GitHub Pages.
2. Drop an image into **Input**, choose a file, or paste it from the clipboard.
3. Click **All layers** in **Output**. Browse 32 individual R, G, B and Alpha planes plus 8 combined RGB planes. **b0** is the least significant bit; **b7** is the most significant. Select a thumbnail to open that layer in Output, where you can zoom in.
4. **Download all · ZIP** saves 40 full-resolution PNGs. The archive name contains the source name and local export start time, for example `avatar-layers-2026-12-13_20-00-13.zip`. Closing the gallery cancels an unfinished export.

Other modes include individual channels, invert, grayscale, XOR and color maps. The LSB extraction panel displays HEX and ASCII. If a ZIP would exceed the memory limit, individual layers can still be viewed and saved.

**Shortcuts:** `←` / `→` modes · `+` / `−` zoom · `0` reset to 1:1 · `Ctrl / ⌘ + V` paste · `Esc` close a dialog.
