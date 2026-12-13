(function (global) {
  'use strict';

  var I18N = {
    ru: {
      appName: 'StegsolveWeb',
      tagline: 'анализ изображений',
      loadingWorkspace: 'Загрузка…',
      inputHint: 'PNG, JPEG, WebP и другие форматы',
      pasteHint: 'или вставьте из буфера · Ctrl / ⌘ + V',
      openImage: 'Открыть',
      savePng: 'Сохранить PNG',
      saveData: 'Сохранить HEX / ASCII',
      operations: 'Операции',
      searchPlaceholder: 'Поиск операций',
      viewer: 'Просмотр',
      recipe: 'Рецепт',
      input: 'Вход',
      output: 'Выход',
      outputEmptyTitle: 'Результат появится здесь',
      outputEmptyText: 'Откройте изображение, чтобы исследовать его каналы и бит-плоскости.',
      noImage: 'Нет изображения',
      emptyTitle: 'Перетащите изображение сюда',
      emptyText: 'Перетащите файл сюда, вставьте из буфера обмена или выберите файл на диске.',
      chooseFile: 'Выбрать изображение',
      fileInfo: 'Файл',
      fileName: 'Имя',
      size: 'Размер',
      pixels: 'Пиксели',
      type: 'Тип',
      extractTitle: 'Извлечение LSB',
      bitOrder: 'Порядок битов',
      bits: 'Биты',
      channels: 'Каналы',
      extractOrder: 'Обход',
      extractBtn: 'Извлечь данные',
      extractHint: 'Быстрая проверка младших битов. Для сложных случаев используйте специализированные инструменты.',
      extractPlaceholder: 'Результат извлечения (HEX + ASCII)',
      extractHexPlaceholder: 'HEX появится после извлечения',
      extractAsciiPlaceholder: 'ASCII появится после извлечения',
      copy: 'Копировать',
      copied: 'Скопировано',
      ready: 'Готово',
      localProcessing: 'Локальная обработка',
      loaded: 'Загружено',
      loadError: 'Не удалось загрузить изображение',
      pasted: 'Изображение вставлено из буфера',
      noImageExtract: 'Сначала загрузите изображение.',
      selectBitChannel: 'Выберите хотя бы один бит и один канал.',
      orderRow: 'По строкам',
      orderCol: 'По столбцам',
      orderPlane: 'По плоскостям',
      msbFirst: 'MSB first',
      lsbFirst: 'LSB first',
      modeHint: 'Колесо мыши над изображением переключает режимы, когда оно помещается в окне. Стрелки ← → работают всегда.',
      catBasic: 'Основные',
      catChannels: 'Каналы',
      catBitplanes: 'Бит-плоскости',
      catBitwise: 'Побитовые операции',
      catMaps: 'Цветовые карты',
      groupRGB: 'RGB',
      mode_normal: 'Обычный',
      mode_invert: 'Инверсия',
      mode_gray: 'Оттенки серого',
      mode_red: 'Красный канал',
      mode_green: 'Зелёный канал',
      mode_blue: 'Синий канал',
      mode_alpha: 'Альфа-канал',
      mode_plane: '{ch} · бит {bit}',
      mode_rgbplane: 'RGB · бит {bit}',
      mode_random: 'Случайная карта {n}',
      mode_xor_rg: 'R XOR G',
      mode_xor_rb: 'R XOR B',
      mode_xor_gb: 'G XOR B',
      mode_xor_rgb: 'R XOR G XOR B',
      ch_red: 'Красный',
      ch_green: 'Зелёный',
      ch_blue: 'Синий',
      ch_alpha: 'Альфа',
      language: 'Язык',
      toggleTheme: 'Переключить тему',
      star: 'Star',
      starRepo: 'Поставить звезду на GitHub',
      help: 'Справка',
      shortcutsTitle: 'Горячие клавиши',
      close: 'Закрыть',
      viewMode: 'Режим просмотра',
      previousMode: 'Предыдущий режим',
      nextMode: 'Следующий режим',
      clearInput: 'Очистить вход и выход',
      resetRecipe: 'Сбросить рецепт',
      resetLayout: 'Восстановить размеры панелей',
      collapseArguments: 'Скрыть параметры',
      expandArguments: 'Показать параметры',
      image: 'Изображение',
      outputFormat: 'Формат результата',
      fitImage: 'Вписать изображение',
      maximizeOutput: 'Развернуть выход',
      restoreOutput: 'Вернуть панели',
      zoomIn: 'Увеличить',
      zoomOut: 'Уменьшить',
      resetZoom: 'Масштаб 1:1',
      step: 'Далее',
      apply: 'Применить',
      autoApply: 'Авто',
      pendingOutput: 'Параметры изменились. Нажмите «Применить».',
      noOperations: 'Ничего не найдено',
      resizeOperations: 'Ширина операций',
      resizeRecipe: 'Ширина рецепта',
      resizeInput: 'Высота входа',
      extractLimit: 'Первые 4096 байт',
      bytes: 'Байт',
      helpIntro: 'Откройте изображение и выберите операцию слева. Исходник остаётся во входе, результат отображается на выходе.',
      helpModes: 'Предыдущий / следующий режим',
      helpZoom: 'Масштаб изображения',
      helpPaste: 'Вставить изображение',
      helpExtract: 'В «Извлечении LSB» выберите биты и каналы. Результат откроется во вкладке HEX / ASCII. Показываются первые 4096 байт.',
      desc_normal: 'Исходное изображение без преобразований.',
      desc_invert: 'Инверсия красного, зелёного и синего каналов.',
      desc_gray: 'Яркость RGB в оттенках серого.',
      desc_channel: 'Отдельный цветовой канал изображения.',
      desc_plane: 'Один бит выбранного канала: 0 → 0, 1 → 255.',
      desc_rgbplane: 'Среднее значение выбранного бита R, G и B.',
      desc_xor2: 'Побитовое XOR двух каналов.',
      desc_xor3: 'Побитовое XOR красного, зелёного и синего каналов.',
      desc_random: 'Цветовая карта, построенная по яркости пикселей.'
    },
    en: {
      appName: 'StegsolveWeb',
      tagline: 'image analysis',
      loadingWorkspace: 'Loading…',
      inputHint: 'PNG, JPEG, WebP and other formats',
      pasteHint: 'or paste from clipboard · Ctrl / ⌘ + V',
      openImage: 'Open',
      savePng: 'Save PNG',
      saveData: 'Save HEX / ASCII',
      operations: 'Operations',
      searchPlaceholder: 'Search operations',
      viewer: 'Viewer',
      recipe: 'Recipe',
      input: 'Input',
      output: 'Output',
      outputEmptyTitle: 'Output will appear here',
      outputEmptyText: 'Open an image to inspect its channels and bit planes.',
      noImage: 'No image',
      emptyTitle: 'Drop an image here',
      emptyText: 'Drop a file here, paste from the clipboard, or choose a file from disk.',
      chooseFile: 'Choose an image',
      fileInfo: 'File',
      fileName: 'Name',
      size: 'Size',
      pixels: 'Pixels',
      type: 'Type',
      extractTitle: 'LSB extract',
      bitOrder: 'Bit order',
      bits: 'Bits',
      channels: 'Channels',
      extractOrder: 'Scan order',
      extractBtn: 'Extract data',
      extractHint: 'Quick check of the least significant bits. Use specialized tools for complex cases.',
      extractPlaceholder: 'Extraction result (HEX + ASCII)',
      extractHexPlaceholder: 'HEX will appear after extraction',
      extractAsciiPlaceholder: 'ASCII will appear after extraction',
      copy: 'Copy',
      copied: 'Copied',
      ready: 'Ready',
      localProcessing: 'Local processing',
      loaded: 'Loaded',
      loadError: 'Failed to load image',
      pasted: 'Image pasted from clipboard',
      noImageExtract: 'Load an image first.',
      selectBitChannel: 'Select at least one bit and one channel.',
      orderRow: 'By rows',
      orderCol: 'By columns',
      orderPlane: 'By planes',
      msbFirst: 'MSB first',
      lsbFirst: 'LSB first',
      modeHint: 'The mouse wheel switches modes when the image fits in the window. Arrow keys ← → always work.',
      catBasic: 'Basic',
      catChannels: 'Channels',
      catBitplanes: 'Bit planes',
      catBitwise: 'Bitwise',
      catMaps: 'Color maps',
      groupRGB: 'RGB',
      mode_normal: 'Normal',
      mode_invert: 'Invert',
      mode_gray: 'Grayscale',
      mode_red: 'Red channel',
      mode_green: 'Green channel',
      mode_blue: 'Blue channel',
      mode_alpha: 'Alpha channel',
      mode_plane: '{ch} · bit {bit}',
      mode_rgbplane: 'RGB · bit {bit}',
      mode_random: 'Random map {n}',
      mode_xor_rg: 'R XOR G',
      mode_xor_rb: 'R XOR B',
      mode_xor_gb: 'G XOR B',
      mode_xor_rgb: 'R XOR G XOR B',
      ch_red: 'Red',
      ch_green: 'Green',
      ch_blue: 'Blue',
      ch_alpha: 'Alpha',
      language: 'Language',
      toggleTheme: 'Toggle theme',
      star: 'Star',
      starRepo: 'Star on GitHub',
      help: 'Help',
      shortcutsTitle: 'Keyboard shortcuts',
      close: 'Close',
      viewMode: 'View mode',
      previousMode: 'Previous mode',
      nextMode: 'Next mode',
      clearInput: 'Clear input and output',
      resetRecipe: 'Reset recipe',
      resetLayout: 'Reset pane layout',
      collapseArguments: 'Hide arguments',
      expandArguments: 'Show arguments',
      image: 'Image',
      outputFormat: 'Output format',
      fitImage: 'Fit image to pane',
      maximizeOutput: 'Maximise output',
      restoreOutput: 'Restore panes',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      resetZoom: 'Actual size (1:1)',
      step: 'Step',
      apply: 'Apply',
      autoApply: 'Auto',
      pendingOutput: 'Settings have changed. Click Apply.',
      noOperations: 'No operations found',
      resizeOperations: 'Operations pane width',
      resizeRecipe: 'Recipe pane width',
      resizeInput: 'Input pane height',
      extractLimit: 'First 4096 bytes',
      bytes: 'Bytes',
      helpIntro: 'Open an image and select an operation on the left. The original stays in Input; the result appears in Output.',
      helpModes: 'Previous / next mode',
      helpZoom: 'Image zoom',
      helpPaste: 'Paste an image',
      helpExtract: 'Choose bits and channels under LSB extract. The result opens in the HEX / ASCII tab. The first 4096 bytes are shown.',
      desc_normal: 'The original image without any changes.',
      desc_invert: 'Invert the red, green and blue channels.',
      desc_gray: 'RGB luminance in grayscale.',
      desc_channel: 'One colour channel of the image.',
      desc_plane: 'One bit of the selected channel: 0 → 0, 1 → 255.',
      desc_rgbplane: 'The average of the selected R, G and B bits.',
      desc_xor2: 'Bitwise XOR of two channels.',
      desc_xor3: 'Bitwise XOR of the red, green and blue channels.',
      desc_random: 'A colour map derived from pixel luminance.'
    }
  };

  var lang = 'ru';

  function readSavedLang() {
    try {
      return global.localStorage.getItem('stegsolve_lang');
    } catch (e) {
      return null;
    }
  }

  function persistLang(next) {
    try {
      global.localStorage.setItem('stegsolve_lang', next);
    } catch (e) {
      /* localStorage may be unavailable; keep the in-memory value */
    }
  }

  function init() {
    var saved = readSavedLang();
    lang = (saved === 'ru' || saved === 'en') ? saved : 'ru';
    return lang;
  }

  function setLang(next) {
    if (next !== 'ru' && next !== 'en') return lang;
    lang = next;
    persistLang(lang);
    return lang;
  }

  function getLang() {
    return lang;
  }

  function t(key, vars) {
    var table = I18N[lang] || I18N.ru;
    var value = table[key];
    if (value === undefined) value = I18N.ru[key];
    if (value === undefined) value = key;
    if (vars) {
      Object.keys(vars).forEach(function (name) {
        value = value.split('{' + name + '}').join(String(vars[name]));
      });
    }
    return value;
  }

  global.StegI18n = {
    init: init,
    setLang: setLang,
    getLang: getLang,
    t: t
  };
})(window);
