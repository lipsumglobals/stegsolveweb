# StegSolveWeb


<a name="ru"></a>

## 🇷🇺 Русский

StegSolveWeb — инструмент для анализа изображений и решения CTF-задач по стеганографии. Он работает в браузере: исходник видно во «Входе», а выбранный канал или битовую плоскость — в «Выходе». Изображение не отправляется на сервер.

Битовая плоскость показывает один и тот же бит каждого пикселя по всему изображению. У каждого 8-битного канала есть восемь таких плоскостей: от младшего бита **b0** до старшего **b7**. Например, можно отдельно посмотреть b3 зелёного канала или открыть совмещённый вид RGB.

### Что умеет

- Показывать каналы R, G, B и Alpha, инверсию, градации серого, XOR и цветовые карты.
- Открывать галерею **Все слои**: 32 отдельные плоскости RGBA и 8 совмещённых RGB. Нажми на миниатюру, чтобы открыть соответствующий слой в «Выходе».
- Сохранять отдельный результат в PNG или все 40 слоёв в одном ZIP в исходном разрешении. В имени ZIP есть название картинки и время экспорта.
- Показывать результат извлечения младших битов в HEX и ASCII.

### Как запустить

Открой `index.html` в браузере. Перетащи изображение в окно, выбери его с диска или вставь из буфера. Для просмотра и скачивания слоёв нажми **Все слои** в панели «Выход».

![Просмотр битовых слоёв и скачивание ZIP](docs/stegsolve-demo.gif)

<a name="en"></a>

## 🇬🇧 English

StegSolveWeb is a browser-based image inspection tool for steganography challenges. The **Input** panel keeps the original image visible, while **Output** shows the selected view. Images are processed locally and are not uploaded.

A bit plane displays one bit position across every pixel in a channel. Each 8-bit channel has eight planes, from **b0** (least significant) to **b7** (most significant).

- Inspect R, G, B and Alpha channels, inversion, grayscale, XOR and color maps.
- Open **All layers** to browse 32 individual RGBA planes and 8 combined RGB views. Select a thumbnail to open that layer in **Output**.
- Save one PNG or download all 40 full-resolution PNGs in a single ZIP named after the source image and export time.
- View extracted low-bit data in HEX or ASCII.

Open `index.html` in your browser, then drop in an image, choose a file, or paste it from the clipboard.
