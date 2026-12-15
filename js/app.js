document.addEventListener('DOMContentLoaded', () => {
    // Canvas & State (Fixed 16:9 ratio: 1067x600)
    const canvas = document.getElementById('previewCanvas');
    const ctx = canvas.getContext('2d');

    const CANVAS_WIDTH = 1067;
    const CANVAS_HEIGHT = 600;

    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    const LANG_STORAGE_KEY = 'uma_title_lang';
    const DEFAULT_RACE_NAME_BY_LANG = { ja: '東京優駿', en: 'Tokyo Yushun' };

    function detectInitialLanguage() {
        try {
            if (typeof localStorage !== 'undefined') {
                const savedLang = localStorage.getItem(LANG_STORAGE_KEY);
                if (savedLang === 'ja' || savedLang === 'en') {
                    return savedLang;
                }
            }
        } catch (e) { }

        const browserLang = (
            typeof navigator !== 'undefined' &&
                Array.isArray(navigator.languages) &&
                navigator.languages.length > 0
                ? navigator.languages[0]
                : (typeof navigator !== 'undefined' ? navigator.language : '')
        ) || 'ja';

        return String(browserLang).toLowerCase().startsWith('ja') ? 'ja' : 'en';
    }

    let currentLang = detectInitialLanguage();
    let hasUserEditedLine1 = false;

    const I18N_TEXT = {
        ja: {
            pageTitle: 'ウマ娘 劇場版レース名メーカー',
            langSwitcherAria: '言語切替',
            changelog: '更新履歴',
            creditLink: '作った人: <strong>@nyaftama</strong>',
            mainTitleHtml: '劇場版レース名メーカー<br><span class="sub-title">「新時代の扉」風 画像作成ツール</span>',
            toolHyperRecovery: 'なんでも超回復メーカー',
            toolOshiBaken: '推しバ券メーカー',
            toolViewAll: 'すべて見る',
            cardSettingsTitle: '画像とテキストの設定',
            dropzoneText: '背景画像を選択またはドラッグ＆ドロップ',
            dropzoneSubtext: 'クリップボードからの貼り付け（Ctrl+V / Cmd+V）にも対応',
            privacyNoteHtml: '画像はブラウザー内で処理されます。<br>サーバー等へアップロードされることはありません。',
            pasteImgBtn: '画像を貼り付け',
            resetImgBtn: '画像をリセット',
            raceNameLabel: 'レース名',
            raceNamePlaceholder: '例: 東京優駿 / 皐月賞 / ジャパンカップ',
            clearInputAria: '入力をクリア',
            variantPanelDefaultTitle: '表記・開催条件の切替',
            closeVariantPanelAria: '切替パネルを閉じる',
            variantNotationLabel: '表記',
            variantNotationAria: 'レース名の表記切替',
            variantEditionLabel: '開催',
            variantEditionAria: '開催条件の切替',
            presetsHelpNote: '入力候補やプリセットを選択すると、自動的に対応するレース情報がセットされます。任意のレース名の入力も可能です。',
            raceDetailsLabel: 'レース情報',
            detailCourseLabel: 'レース場',
            detailFieldTypeLabel: 'コース',
            detailDirectionLabel: '回り',
            detailDistLabel: '距離',
            detailWeatherLabel: '天候',
            detailConditionLabel: 'バ場状態',
            showCourseTitle: 'レース場を表示',
            showFieldTypeTitle: 'コースを表示',
            showDirectionTitle: '回りを表示',
            showDistTitle: '距離を表示',
            showWeatherTitle: '天候を表示',
            showConditionTitle: 'バ場状態を表示',
            customShortcut: 'カスタム',
            moistureShortcut: 'バ場水分',
            courseInputPlaceholder: 'レース場名',
            fieldTypeInputPlaceholder: 'コース',
            distInputPlaceholder: '例: 2400',
            conditionInputPlaceholder: '例: 1.5',
            max10Chars: '10文字まで',
            max10CharsExceeded: '10文字まで（文字数超過）',
            customOptionLabel: 'カスタム...',
            moistureOptionLabel: 'バ場水分...',
            previewTitle: 'プレビュー',
            letterboxTitle: '上下に黒帯を追加',
            letterboxLabel: '黒帯を追加',
            brightenTitle: '背景画像を少し明るく調整',
            brightenLabel: '明るさ調整',
            dragMoveText: '文字を移動',
            dragMoveImage: '画像を移動',
            rotateLeftBtn: '左回転',
            rotateRightBtn: '右回転',
            canvasLockTitle: 'キャンバスの操作をロック / 解除',
            canvasLockLabel: 'ロック',
            redrawBtn: '再描画',
            resetBtn: '設定をリセット',
            advancedSettingsSummary: '詳細設定（文字サイズ・位置・画像拡大率・明るさ）',
            textSizeLine1Label: '文字サイズ (1行目)',
            textSizeLine2Label: '文字サイズ (2行目)',
            posYLabel: '文字の上下位置 (Y)',
            posXLabel: '文字の左右位置 (X)',
            imgScaleLabel: '画像の拡大率',
            imgBrightnessLabel: '画像の明るさ',
            generateBtn: '静止画を生成',
            generateGifBtn: 'GIFアニメを生成',
            footerDisclaimer: '※当ツールは「ウマ娘 プリティーダービー」の非公式ツールです。',
            modalImageReadyTitle: 'レース名画像が完成しました！',
            modalSaveDescHtml: '画像を長押し（または右クリック）でデバイスに保存できます。<br><span style="color: var(--primary-hover, #1b5e20); font-weight: bold;">X（Twitter）でシェアする際は、保存した画像を添付してください。</span>',
            modalImageAlt: 'レース名カット画像',
            downloadBtn: 'ダウンロード',
            shareOnXBtn: 'Xでシェア',
            closeBtn: '閉じる',
            modalGifGeneratingTitle: 'GIFアニメを生成中...',
            modalGifDoneTitle: 'GIFアニメが完成しました！',
            modalGifWaitDesc: 'しばらくお待ちください',
            modalGifAlt: 'GIFアニメプレビュー',
            charCount: (len) => `${len}/50文字`,
            errGeneric: 'エラーが発生しました',
            errEmoji: '絵文字は使用できません',
            errObstaclePrompt: 'コースを「障害」に変更してください',
            errObstacleBtn: '（変更する）',
            variantPanelTitleWithRace: (name) => `${name} の表記・開催条件を切替`,
            editionStandard: '通常',
            editionUma: 'ウマ娘',
            metaMoreNotations: (n) => `他${n}表記`,
            metaMoreEditions: (n) => `他${n}開催`,
            metaSeparator: '・',
            overseasBadgePrefix: '海外',
            toastSelectImage: '画像ファイルを選択してください',
            toastImageLoaded: '画像を読み込みました',
            toastConvertingHeic: 'HEIC画像を変換中...',
            toastHeicUnsupported: 'HEIC画像の変換に対応していません。JPEG/PNG画像をご利用ください',
            toastHeicUnsupportedTry: 'HEIC画像の変換に対応していません。JPEG/PNG形式をお試しください',
            toastImageLoadFailed: '画像の読み込みに失敗しました',
            toastClipboardReadUnsupported: 'お使いのブラウザはクリップボードの読み取りに対応していません',
            toastClipboardNoImage: 'クリップボードに画像が見つかりませんでした',
            toastClipboardReadFailed: 'クリップボードの画像読み取りに失敗しました（権限が必要です）',
            toastNoImageToRotate: '回転する画像が選択されていません',
            toastImageRotated: (deg) => `画像を ${deg}° 回転しました`,
            toastImageReset: '選択中の画像をリセットしました',
            toastCanvasRedrawn: 'キャンバスを再描画しました',
            toastCanvasLocked: 'キャンバス操作をロックしました',
            toastCanvasUnlocked: 'キャンバス操作のロックを解除しました',
            toastSettingsReset: '設定をリセットしました',
            toastImageDownloaded: '画像をダウンロードしました',
            toastImageCopyFailed: '画像のコピーに失敗しました',
            toastImageCopied: '画像をクリップボードにコピーしました',
            toastClipboardCopyUnsupported: 'クリップボードへのコピーに対応していません',
            toastEnterRaceName: '1行目のレース名を入力してください',
            toastGifLibLoadFailed: 'GIFライブラリの読み込みに失敗しました',
            toastGifWorkerLoadFailed: 'ワーカーの読み込みに失敗しました。ネットワーク接続を確認してください',
            toastGifGenFailed: 'GIF生成に失敗しました',
            toastGifDownloaded: 'GIFアニメをダウンロードしました',
            tweetStatic: (name) => `「${name}」のレース名カットを作成しました！\n#ウマ娘 #劇場版レース名メーカー\n`,
            tweetGif: (name) => `「${name}」のレース名カットGIFを作成しました！\n#ウマ娘 #劇場版レース名メーカー\n`
        },
        en: {
            pageTitle: 'Umamusume Movie Race Title Cut Maker',
            langSwitcherAria: 'Language Switcher',
            changelog: 'Changelog',
            creditLink: 'Created by: <strong>@nyaftama</strong>',
            mainTitleHtml: 'Umamusume Movie Race Title Cut Maker<br><span class="sub-title">"Beginning of a New Era" Style Image Generator</span>',
            toolHyperRecovery: 'Hyper Recovery Banner Maker',
            toolOshiBaken: 'Oshi-baken Maker',
            toolViewAll: 'View All',
            cardSettingsTitle: 'Image & Text Settings',
            dropzoneText: 'Select a background image or drag & drop',
            dropzoneSubtext: 'Also supports pasting from clipboard (Ctrl+V / Cmd+V)',
            privacyNoteHtml: 'Images are processed locally in your browser.<br>They are never uploaded to any server.',
            pasteImgBtn: 'Paste Image',
            resetImgBtn: 'Reset Image',
            raceNameLabel: 'Race Name',
            raceNamePlaceholder: 'e.g. Tokyo Yushun / Satsuki Sho / Japan Cup',
            clearInputAria: 'Clear input',
            variantPanelDefaultTitle: 'Switch Name / Edition',
            closeVariantPanelAria: 'Close switcher panel',
            variantNotationLabel: 'Name',
            variantNotationAria: 'Switch race name notation',
            variantEditionLabel: 'Edition',
            variantEditionAria: 'Switch race edition',
            presetsHelpNote: 'Selecting a suggestion or preset automatically fills the matching race details. You can also type any custom race name.',
            raceDetailsLabel: 'Race Details',
            detailCourseLabel: 'Racecourse',
            detailFieldTypeLabel: 'Surface',
            detailDirectionLabel: 'Direction',
            detailDistLabel: 'Distance',
            detailWeatherLabel: 'Weather',
            detailConditionLabel: 'Track Cond.',
            showCourseTitle: 'Show racecourse',
            showFieldTypeTitle: 'Show surface',
            showDirectionTitle: 'Show direction',
            showDistTitle: 'Show distance',
            showWeatherTitle: 'Show weather',
            showConditionTitle: 'Show track condition',
            customShortcut: 'Custom',
            moistureShortcut: 'Moisture',
            courseInputPlaceholder: 'Racecourse name',
            fieldTypeInputPlaceholder: 'Surface',
            distInputPlaceholder: 'e.g. 2400',
            conditionInputPlaceholder: 'e.g. 1.5',
            max10Chars: 'Up to 10 chars',
            max10CharsExceeded: 'Up to 10 chars (limit exceeded)',
            customOptionLabel: 'Custom...',
            moistureOptionLabel: 'Moisture...',
            previewTitle: 'Preview',
            letterboxTitle: 'Add black letterbox bars at top and bottom',
            letterboxLabel: 'Black Bars',
            brightenTitle: 'Slightly brighten background image',
            brightenLabel: 'Brightness',
            dragMoveText: 'Move Text',
            dragMoveImage: 'Move Image',
            rotateLeftBtn: 'Rotate Left',
            rotateRightBtn: 'Rotate Right',
            canvasLockTitle: 'Lock / Unlock canvas interaction',
            canvasLockLabel: 'Lock',
            redrawBtn: 'Redraw',
            resetBtn: 'Reset Settings',
            advancedSettingsSummary: 'Advanced Settings (Font Size, Position, Image Scale, Brightness)',
            textSizeLine1Label: 'Font Size (Line 1)',
            textSizeLine2Label: 'Font Size (Line 2)',
            posYLabel: 'Text Vertical Pos (Y)',
            posXLabel: 'Text Horizontal Pos (X)',
            imgScaleLabel: 'Image Scale',
            imgBrightnessLabel: 'Image Brightness',
            generateBtn: 'Generate Image',
            generateGifBtn: 'Generate GIF',
            footerDisclaimer: '* This is an unofficial fan-made tool for "Umamusume: Pretty Derby".',
            modalImageReadyTitle: 'Your Race Title Image Is Ready!',
            modalSaveDescHtml: 'Long-press (or right-click) the image to save it to your device.<br><span style="color: var(--primary-hover, #1b5e20); font-weight: bold;">Please attach the saved image when sharing on X (Twitter).</span>',
            modalImageAlt: 'Race Title Cut Image',
            downloadBtn: 'Download',
            shareOnXBtn: 'Share on X',
            closeBtn: 'Close',
            modalGifGeneratingTitle: 'Generating GIF Animation...',
            modalGifDoneTitle: 'Your GIF Animation Is Ready!',
            modalGifWaitDesc: 'Please wait a moment',
            modalGifAlt: 'GIF Animation Preview',
            charCount: (len) => `${len}/50 chars`,
            errGeneric: 'An error occurred',
            errEmoji: 'Emojis cannot be used',
            errObstaclePrompt: 'Please change Surface to "Jump"',
            errObstacleBtn: '(Change)',
            variantPanelTitleWithRace: (name) => `Switch Name / Edition: ${name}`,
            editionStandard: 'Standard',
            editionUma: 'Umamusume',
            metaMoreNotations: (n) => `+${n} ${n === 1 ? 'name' : 'names'}`,
            metaMoreEditions: (n) => `+${n} ${n === 1 ? 'edition' : 'editions'}`,
            metaSeparator: ' · ',
            overseasBadgePrefix: 'INTL',
            toastSelectImage: 'Please select an image file',
            toastImageLoaded: 'Image loaded',
            toastConvertingHeic: 'Converting HEIC image...',
            toastHeicUnsupported: 'HEIC conversion is not supported. Please use a JPEG or PNG image',
            toastHeicUnsupportedTry: 'HEIC conversion is not supported. Please try JPEG or PNG format',
            toastImageLoadFailed: 'Failed to load image',
            toastClipboardReadUnsupported: 'Your browser does not support reading from clipboard',
            toastClipboardNoImage: 'No image found in clipboard',
            toastClipboardReadFailed: 'Failed to read image from clipboard (permission required)',
            toastNoImageToRotate: 'No image selected to rotate',
            toastImageRotated: (deg) => `Rotated image to ${deg}°`,
            toastImageReset: 'Selected image has been reset',
            toastCanvasRedrawn: 'Canvas redrawn',
            toastCanvasLocked: 'Canvas interaction locked',
            toastCanvasUnlocked: 'Canvas interaction unlocked',
            toastSettingsReset: 'Settings reset',
            toastImageDownloaded: 'Image downloaded',
            toastImageCopyFailed: 'Failed to copy image',
            toastImageCopied: 'Image copied to clipboard',
            toastClipboardCopyUnsupported: 'Copying to clipboard is not supported',
            toastEnterRaceName: 'Please enter a race name on Line 1',
            toastGifLibLoadFailed: 'Failed to load GIF library',
            toastGifWorkerLoadFailed: 'Failed to load GIF worker. Please check your network connection',
            toastGifGenFailed: 'Failed to generate GIF',
            toastGifDownloaded: 'GIF animation downloaded',
            tweetStatic: (name) => `Created a "${name}" race title cut!\n#Umamusume #UmamusumeTitleMaker\n`,
            tweetGif: (name) => `Created a "${name}" race title cut GIF!\n#Umamusume #UmamusumeTitleMaker\n`
        }
    };

    function t(key, ...args) {
        const dict = I18N_TEXT[currentLang] || I18N_TEXT.ja;
        const val = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : I18N_TEXT.ja[key];
        if (typeof val === 'function') return val(...args);
        return val !== undefined ? val : key;
    }

    const COURSE_EN_MAP = {
        '札幌': 'Sapporo', '函館': 'Hakodate', '新潟': 'Niigata', '福島': 'Fukushima', '中山': 'Nakayama',
        '東京': 'Tokyo', '中京': 'Chukyo', '京都': 'Kyoto', '阪神': 'Hanshin', '小倉': 'Kokura',
        '帯広': 'Obihiro', '門別': 'Monbetsu', '盛岡': 'Morioka', '水沢': 'Mizusawa', '浦和': 'Urawa',
        '船橋': 'Funabashi', '大井': 'Oi', '川崎': 'Kawasaki', '金沢': 'Kanazawa', '笠松': 'Kasamatsu',
        '名古屋': 'Nagoya', '園田': 'Sonoda', '姫路': 'Himeji', '高知': 'Kochi', '佐賀': 'Saga',
        'アスコット': 'Ascot', 'アブドゥルアジーズ': 'King Abdulaziz', 'ヴェリフェディ': 'Veliefendi',
        'エプソム': 'Epsom', 'ガルフストリーム': 'Gulfstream Park', 'カラ': 'Curragh',
        'キーンランド': 'Keeneland', 'グッドウッド': 'Goodwood', 'クランジ': 'Kranji',
        'ケルン': 'Cologne', 'コーフィールド': 'Caulfield', 'コロニアルダウンズ': 'Colonial Downs',
        'サラトガ': 'Saratoga', 'サンクルー': 'Saint-Cloud', 'サンタアニタパーク': 'Santa Anita Park',
        'サンダウン': 'Sandown', 'シャティン': 'Sha Tin', 'シャンティイ': 'Chantilly',
        'セランゴール': 'Selangor', 'ソウル': 'Seoul', 'チャーチルダウンズ': 'Churchill Downs',
        'デルマー': 'Del Mar', 'ドンカスター': 'Doncaster', 'ドーヴィル': 'Deauville',
        'ナドアルシバ': 'Nad Al Sheba', 'ニューベリー': 'Newbury', 'ニューマーケット': 'Newmarket',
        'ハッピーバレー': 'Happy Valley', 'バーデンバーデン': 'Baden-Baden', 'ピムリコ': 'Pimlico',
        'フレミントン': 'Flemington', 'ベルモントパーク': 'Belmont Park', 'ホッペガルテン': 'Hoppegarten',
        'ムーニーバレー': 'Moonee Valley', 'メイダン': 'Meydan', 'ヨーク': 'York',
        'ランドウィック': 'Randwick', 'レパーズタウン': 'Leopardstown', 'ローズヒル': 'Rosehill',
        'ローズヒルガーデンズ': 'Rosehill Gardens', 'ローレルパーク': 'Laurel Park', 'ロンシャン': 'Longchamp'
    };

    const FIELD_TYPE_EN_MAP = {
        '芝': 'Turf',
        'ダート': 'Dirt',
        '障害': 'Jump',
        'オールウェザー': 'All-Weather',
        'ばんえい': "Ban'ei"
    };

    const DIRECTION_EN_MAP = {
        '左': 'Left',
        '右': 'Right',
        '直線': 'Straight',
        '左内': 'Left (Inner)',
        '左外': 'Left (Outer)',
        '右内': 'Right (Inner)',
        '右外': 'Right (Outer)'
    };

    const WEATHER_EN_MAP = {
        '晴': 'Sunny',
        '曇': 'Cloudy',
        '雨': 'Rainy',
        '雪': 'Snowy',
        '小雨': 'Light Rain',
        '小雪': 'Light Snow'
    };

    const CONDITION_EN_MAP = {
        '良': 'Firm',
        '稍重': 'Good',
        '重': 'Soft',
        '不良': 'Heavy'
    };

    const DETAIL_EN_MAPS = {
        course: COURSE_EN_MAP,
        fieldType: FIELD_TYPE_EN_MAP,
        direction: DIRECTION_EN_MAP,
        weather: WEATHER_EN_MAP,
        condition: CONDITION_EN_MAP
    };

    function localizeDetailValue(category, rawVal, lang = currentLang) {
        if (!rawVal || lang !== 'en') return rawVal || '';
        const map = DETAIL_EN_MAPS[category];
        if (!map) return rawVal;
        return map[rawVal] || rawVal;
    }

    function toCanonicalDetailValue(category, rawVal) {
        if (!rawVal) return '';
        const map = DETAIL_EN_MAPS[category];
        if (!map) return rawVal;
        if (Object.prototype.hasOwnProperty.call(map, rawVal)) return rawVal;
        const lower = String(rawVal).trim().toLowerCase();
        for (const [jp, en] of Object.entries(map)) {
            if (en.toLowerCase() === lower) return jp;
        }
        return rawVal;
    }

    function translateKnownDetailValue(category, rawVal, targetLang = currentLang) {
        if (!rawVal) return '';
        const canonical = toCanonicalDetailValue(category, rawVal);
        if (targetLang === 'en') {
            return localizeDetailValue(category, canonical, 'en');
        }
        return canonical;
    }

    function formatYearsEn(str) {
        return String(str || '')
            .replace(/年/g, '')
            .replace(/〜/g, '–')
            .replace(/・/g, ', ');
    }

    function localizeEditionNote(note, lang = currentLang) {
        if (!note) return '';
        if (lang !== 'en') return note;
        const n = note.trim();
        if (n === '通常開催') return 'Standard';
        let m = n.match(/^(.+?)代替開催（(.+?)）$/);
        if (m) {
            return `Alt. ${localizeDetailValue('course', m[1].trim(), 'en')} (${formatYearsEn(m[2])})`;
        }
        m = n.match(/^(.+?)開催（(.+?)）$/);
        if (m) {
            return `${localizeDetailValue('course', m[1].trim(), 'en')} (${formatYearsEn(m[2])})`;
        }
        m = n.match(/^旧条件（(.+?)）$/);
        if (m) {
            return `Former (${formatYearsEn(m[1])})`;
        }
        return n;
    }

    function formatEditionSummary(ed, lang = currentLang) {
        if (!ed) return '';
        return [
            localizeDetailValue('course', ed.track, lang),
            localizeDetailValue('fieldType', ed.fieldType, lang),
            localizeDetailValue('direction', ed.direction, lang),
            ed.distance
        ].filter(Boolean).join(' ');
    }

    const state = {
        bgImage: null,
        imgRotation: 0, // 0, 90, 180, 270 degrees
        textLine1: DEFAULT_RACE_NAME_BY_LANG[currentLang] || '東京優駿',
        textLine2: '',
        // Line 2 detail fields
        detailCourse: '東京',
        detailFieldType: '芝',
        detailDirection: '左',
        detailDist: '2400m',
        detailWeather: '曇',
        detailCondition: '重',
        detailEnabled: {
            course: true,
            fieldType: true,
            direction: true,
            dist: true,
            weather: true,
            condition: true
        },

        isCanvasLocked: false,
        textSizeLine1: 188, // Line 1 font size default: 188px
        textSizeLine2: 40,  // Line 2 font size default: 40px
        showLetterbox: true, // CinemaScope black bars default ON

        posX: 50, // percentage 0 - 100
        posY: 50, // default 50%
        imgX: 0,  // percentage offset
        imgY: 0,  // percentage offset
        imgScale: 100, // percentage
        showBrighten: false, // Image brightness boost default OFF
        imgBrightness: 130,  // Brightness value default 130%
        dragTarget: 'image', // default 'image'
        isDragging: false,
        dragStart: { x: 0, y: 0 }
    };

    // DOM Elements
    const dropzone = document.getElementById('dropzone');
    const fileInput = document.getElementById('fileInput');
    const pasteImgBtn = document.getElementById('pasteImgBtn');
    const rotateImgLeftBtn = document.getElementById('rotateImgLeftBtn');
    const rotateImgRightBtn = document.getElementById('rotateImgRightBtn');
    const resetImgBtn = document.getElementById('resetImgBtn');

    // Inputs Line 1 with Autocomplete
    const textLine1Input = document.getElementById('textLine1');
    const textLine1CharNote = document.querySelector('label[for="textLine1"] .form-label-note') || document.querySelector('.form-label-note');
    const clearRaceInputBtn = document.getElementById('clearRaceInputBtn');
    const raceSuggestionsBox = document.getElementById('raceSuggestionsBox');
    const textLine1Error = document.getElementById('textLine1Error');
    const raceVariantPanel = document.getElementById('raceVariantPanel');
    const raceVariantPanelTitle = document.getElementById('raceVariantPanelTitle');
    const closeVariantPanelBtn = document.getElementById('closeVariantPanelBtn');
    const raceNotationRow = document.getElementById('raceNotationRow');
    const raceNotationChips = document.getElementById('raceNotationChips');
    const raceEditionRow = document.getElementById('raceEditionRow');
    const raceEditionChips = document.getElementById('raceEditionChips');

    const langBtnJa = document.getElementById('langBtnJa');
    const langBtnEn = document.getElementById('langBtnEn');

    function updateLine1CharCount() {
        if (!textLine1CharNote) return;
        const len = textLine1Input ? textLine1Input.value.length : (state.textLine1 || '').length;
        textLine1CharNote.textContent = t('charCount', len);
    }

    // Detail Selects & Custom Inputs (6 items)
    const courseSelect = document.getElementById('courseSelect');
    const courseInput = document.getElementById('courseInput');
    const fieldTypeSelect = document.getElementById('fieldTypeSelect');
    const fieldTypeInput = document.getElementById('fieldTypeInput');
    const directionSelect = document.getElementById('directionSelect');
    const directionInput = document.getElementById('directionInput');
    const distSelect = document.getElementById('distSelect');
    const distInput = document.getElementById('distInput');
    const weatherSelect = document.getElementById('weatherSelect');
    const weatherInput = document.getElementById('weatherInput');
    const conditionSelect = document.getElementById('conditionSelect');
    const conditionInput = document.getElementById('conditionInput');

    const presetChips = document.querySelectorAll('.preset-chip');
    const presetsWrapper = document.querySelector('.presets-wrapper');
    let presetsDisableTimeout = null;

    function setPresetsDisabled(disabled) {
        if (!presetsWrapper) return;
        if (presetsDisableTimeout) {
            clearTimeout(presetsDisableTimeout);
            presetsDisableTimeout = null;
        }

        if (disabled) {
            presetsWrapper.classList.add('disabled');
        } else {
            presetsDisableTimeout = setTimeout(() => {
                presetsWrapper.classList.remove('disabled');
            }, 250);
        }
    }
    const redrawBtn = document.getElementById('redrawBtn');

    const canvasLockCheckbox = document.getElementById('canvasLockCheckbox');
    const canvasLockToggle = document.getElementById('canvasLockToggle');
    const canvasCard = document.querySelector('.canvas-card');

    const textSizeLine1Input = document.getElementById('textSizeLine1');
    const textSizeLine1Val = document.getElementById('textSizeLine1Val');
    const textSizeLine2Input = document.getElementById('textSizeLine2');
    const textSizeLine2Val = document.getElementById('textSizeLine2Val');
    const posYInput = document.getElementById('posY');
    const posYVal = document.getElementById('posYVal');
    const posXInput = document.getElementById('posX');
    const posXVal = document.getElementById('posXVal');
    const imgScaleInput = document.getElementById('imgScale');
    const imgScaleVal = document.getElementById('imgScaleVal');
    const letterboxCheckbox = document.getElementById('letterboxCheckbox');
    const brightenCheckbox = document.getElementById('brightenCheckbox');
    const brightenToggle = document.getElementById('brightenToggle');
    const imgBrightnessInput = document.getElementById('imgBrightness');
    const imgBrightnessVal = document.getElementById('imgBrightnessVal');
    const imgBrightnessWrapper = document.getElementById('imgBrightnessWrapper');
    const dragTargetRadios = document.querySelectorAll('input[name="dragTarget"]');

    const resetBtn = document.getElementById('resetBtn');
    const generateBtn = document.getElementById('generateBtn');
    const generateGifBtn = document.getElementById('generateGifBtn');

    // Modal
    const shareModal = document.getElementById('shareModal');
    const shareStep1 = document.getElementById('shareStep1');
    const shareImagePreview = document.getElementById('shareImagePreview');
    const downloadModalBtn = document.getElementById('downloadModalBtn');
    const twitterShareBtn = document.getElementById('twitterShareBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const closeModalHeaderBtn = document.getElementById('closeModalHeaderBtn');
    const copyImageBtn = document.getElementById('copyImageBtn');

    // GIF Modal step elements
    const shareStepGif = document.getElementById('shareStepGif');
    const gifModalTitle = document.getElementById('gifModalTitle');
    const gifLoadingState = document.getElementById('gifLoadingState');
    const gifResultState = document.getElementById('gifResultState');
    const gifPreview = document.getElementById('gifPreview');
    const gifSeekbarFill = document.getElementById('gifSeekbarFill');
    const gifCurrentTime = document.getElementById('gifCurrentTime');
    const gifTwitterShareBtn = document.getElementById('gifTwitterShareBtn');
    const downloadGifBtn = document.getElementById('downloadGifBtn');
    const closeGifModalBtn = document.getElementById('closeGifModalBtn');
    const closeGifModalHeaderBtn = document.getElementById('closeGifModalHeaderBtn');

    let currentGifBlobUrl = null;

    // NG Words Filter State & Encoded Fallback
    let ngWords = [];
    let isNgWordDetected = false;
    let registeredRaceNameSet = new Set();

    const FALLBACK_NG_WORDS_B64 = "";

    function decodeTripleBase64(b64Str) {
        try {
            const cleanStr = String(b64Str).replace(/\s+/g, '');
            const pass1 = atob(cleanStr).replace(/\s+/g, '');
            const pass2 = atob(pass1).replace(/\s+/g, '');
            const pass3Binary = atob(pass2);
            const bytes = new Uint8Array(pass3Binary.length);
            for (let j = 0; j < pass3Binary.length; j++) {
                bytes[j] = pass3Binary.charCodeAt(j);
            }
            return new TextDecoder('utf-8').decode(bytes);
        } catch (e) {
            console.warn('Failed to decode Base64:', e);
            return '';
        }
    }

    async function loadNgWords() {
        let loadedText = '';
        try {
            const versionBadge = document.querySelector('.version-badge');
            const version = versionBadge ? versionBadge.textContent.trim().replace(/^v/, '') : '';
            const fetchUrl = version ? `data/ng_words.txt?v=${version}` : 'data/ng_words.txt';
            const response = await fetch(fetchUrl);
            if (response.ok) {
                const rawText = await response.text();
                loadedText = decodeTripleBase64(rawText);
            }
        } catch (err) {
            console.warn('Could not fetch ng_words.txt:', err);
        }

        if (!loadedText) {
            loadedText = decodeTripleBase64(FALLBACK_NG_WORDS_B64);
        }

        if (loadedText) {
            ngWords = loadedText
                .split(/\r?\n/)
                .map(w => w.trim())
                .filter(w => w.length > 0 && !w.includes('\uFFFD') && /^[\u3040-\u30FF\u4E00-\u9FAF\uFF00-\uFFEF\w]+$/u.test(w));
        }

        validateAllInputs();
    }

    function normalizeText(str) {
        if (!str) return '';
        let normalized = str.normalize('NFKC').toLowerCase();
        return normalized.replace(/[\u30a1-\u30f6]/g, (ch) => {
            return String.fromCharCode(ch.charCodeAt(0) - 0x60);
        });
    }

    function hasEmoji(str) {
        if (!str) return false;
        try {
            if (/\p{Extended_Pictographic}/u.test(str)) {
                return true;
            }
        } catch (e) { }

        const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}\u{1F900}-\u{1F9FF}\u{1FA70}-\u{1FAFF}\u{2300}-\u{23FF}]/u;
        return emojiRegex.test(str);
    }

    function checkTextError(text, ignoreObstacleWord = (fieldTypeSelect && fieldTypeSelect.value === '障害')) {
        if (!text || text.trim().length === 0) return { error: false, type: null };
        if (hasEmoji(text)) return { error: true, type: 'emoji' };
        if (ngWords.length > 0) {
            const normalizedText = normalizeText(text);
            for (const word of ngWords) {
                const normalizedWord = normalizeText(word);
                // コースで「障害」が選択されている場合は「障害」「害」という単体のNG判定のみ無効化
                if (ignoreObstacleWord && (normalizedWord === '障害' || normalizedWord === '害')) {
                    continue;
                }
                if (normalizedWord && normalizedText.includes(normalizedWord)) {
                    return { error: true, type: 'ng' };
                }
            }
        }
        return { error: false, type: null };
    }

    function validateAllInputs() {
        const isObstacleMode = fieldTypeSelect && fieldTypeSelect.value === '障害';
        const normalizedLine1Trimmed = normalizeText((state.textLine1 || '').trim());
        const isRegisteredRaceName = Boolean(normalizedLine1Trimmed && registeredRaceNameSet.has(normalizedLine1Trimmed));
        const requiresObstacleChange = !isObstacleMode && Boolean(state.textLine1 && state.textLine1.includes('障害'));

        let line1Result;
        if (hasEmoji(state.textLine1)) {
            line1Result = { error: true, type: 'emoji' };
        } else if (isRegisteredRaceName && !requiresObstacleChange) {
            line1Result = { error: false, type: null };
        } else {
            line1Result = checkTextError(state.textLine1);
        }
        const line2Result = isObstacleMode ? { error: false, type: null } : checkTextError(state.textLine2);

        let isCourseError = false;
        if (courseSelect && courseSelect.value === 'custom') {
            const courseVal = courseInput ? courseInput.value : '';
            const courseCheck = checkTextError(courseVal);
            if (courseCheck.error || courseVal.length > 10) {
                isCourseError = true;
                if (courseInput) courseInput.classList.add('input-error');
                if (courseCharHint) {
                    courseCharHint.classList.add('hint-error');
                    courseCharHint.textContent = courseVal.length > 10 ? t('max10CharsExceeded') : t('max10Chars');
                }
            } else {
                if (courseInput) courseInput.classList.remove('input-error');
                if (courseCharHint) {
                    courseCharHint.classList.remove('hint-error');
                    courseCharHint.textContent = t('max10Chars');
                }
            }
        } else {
            if (courseInput) courseInput.classList.remove('input-error');
            if (courseCharHint) {
                courseCharHint.classList.remove('hint-error');
                courseCharHint.textContent = t('max10Chars');
            }
        }

        let isFieldTypeError = false;
        if (fieldTypeSelect && fieldTypeSelect.value === 'custom') {
            const fieldTypeVal = fieldTypeInput ? fieldTypeInput.value : '';
            const fieldTypeCheck = checkTextError(fieldTypeVal);
            if (fieldTypeCheck.error || fieldTypeVal.length > 10) {
                isFieldTypeError = true;
                if (fieldTypeInput) fieldTypeInput.classList.add('input-error');
                if (fieldTypeCharHint) {
                    fieldTypeCharHint.classList.add('hint-error');
                    fieldTypeCharHint.textContent = fieldTypeVal.length > 10 ? t('max10CharsExceeded') : t('max10Chars');
                }
            } else {
                if (fieldTypeInput) fieldTypeInput.classList.remove('input-error');
                if (fieldTypeCharHint) {
                    fieldTypeCharHint.classList.remove('hint-error');
                    fieldTypeCharHint.textContent = t('max10Chars');
                }
            }
        } else {
            if (fieldTypeInput) fieldTypeInput.classList.remove('input-error');
            if (fieldTypeCharHint) {
                fieldTypeCharHint.classList.remove('hint-error');
                fieldTypeCharHint.textContent = t('max10Chars');
            }
        }

        let isDistError = false;
        if (!isObstacleMode) {
            const distCheck = checkTextError(state.detailDist);
            if (distCheck.error) {
                isDistError = true;
            }
        }
        if (distSelect && distSelect.value === 'custom') {
            const distVal = distInput ? distInput.value : '';
            const customDistCheck = isObstacleMode ? { error: false, type: null } : checkTextError(distVal);
            if (customDistCheck.error || distVal.length > 10) {
                isDistError = true;
                if (distInput) distInput.classList.add('input-error');
            } else {
                if (distInput) distInput.classList.remove('input-error');
            }
        } else {
            if (distInput) distInput.classList.remove('input-error');
        }

        // 連結文字列によるNGワード迂回判定
        // 「障害」選択時はNGワード判定の範囲を「レース名 + レース場 + コース」にする
        const line1ForCombined = (isRegisteredRaceName && !requiresObstacleChange) ? '' : (state.textLine1 || '');
        const rawCombinedText = isObstacleMode ? (
            line1ForCombined +
            (state.detailCourse || '') +
            (state.detailFieldType || '')
        ).replace(/\s+/g, '') : (
            line1ForCombined +
            (state.detailCourse || '') +
            (state.detailFieldType || '') +
            (state.detailDirection || '') +
            (state.detailDist || '') +
            (state.textLine2 || '')
        ).replace(/\s+/g, '');
        const combinedResult = checkTextError(rawCombinedText);

        const isError = line1Result.error || line2Result.error || isCourseError || isFieldTypeError || isDistError || combinedResult.error;
        isNgWordDetected = isError;

        if (textLine1Input) {
            if (line1Result.error) {
                textLine1Input.classList.add('input-error');
                if (textLine1Error) {
                    textLine1Error.style.display = 'flex';
                    const span = textLine1Error.querySelector('span');
                    if (span) {
                        if (line1Result.type === 'emoji') {
                            span.textContent = t('errEmoji');
                        } else if (!isObstacleMode && state.textLine1 && state.textLine1.includes('障害')) {
                            span.innerHTML = `${escapeHtml(t('errObstaclePrompt'))}<button type="button" id="changeToObstacleBtn" style="background:none;border:none;color:inherit;font:inherit;text-decoration:underline;font-weight:bold;cursor:pointer;padding:0 2px;margin-left:2px;">${escapeHtml(t('errObstacleBtn'))}</button>`;
                        } else {
                            span.textContent = t('errGeneric');
                        }
                    }
                }
            } else {
                textLine1Input.classList.remove('input-error');
                if (textLine1Error) textLine1Error.style.display = 'none';
            }
        }

        renderCanvasSafe(50);
        return isError;
    }

    // Toast Notification
    let toastTimeout;
    function showToast(msg, duration = 2500) {
        const toast = document.getElementById('toast');
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => toast.classList.remove('show'), duration);
    }

    // Offscreen Canvas Cache
    const textCacheCanvas = document.createElement('canvas');
    textCacheCanvas.width = CANVAS_WIDTH;
    textCacheCanvas.height = CANVAS_HEIGHT;
    const textCacheCtx = textCacheCanvas.getContext('2d');
    let isTextCacheDirty = true;

    function markTextCacheDirty() {
        isTextCacheDirty = true;
    }

    // WebFont Safety Wrapper & 2-Pass Render
    let fontLoadTimer = null;
    function renderCanvasSafe(delay = 100) {
        markTextCacheDirty();
        if (fontLoadTimer) clearTimeout(fontLoadTimer);
        fontLoadTimer = setTimeout(() => {
            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(() => {
                    renderCanvas();
                    // 2-Pass render to guarantee text measurement after web font load
                    requestAnimationFrame(() => {
                        markTextCacheDirty();
                        renderCanvas();
                    });
                }).catch(() => {
                    renderCanvas();
                });
            } else {
                renderCanvas();
            }
        }, delay);
    }

    // 括弧の空き容量トリミング用Set（開き括弧：左側50%削り、閉じ括弧：右側50%削り）
    const OPENING_BRACKETS = new Set(['（', '「', '［', '｛', '『', '【', '＜', '《', '〔', '〖', '“', '‘']);
    const CLOSING_BRACKETS = new Set(['）', '」', '］', '｝', '』', '】', '＞', '》', '〕', '〗', '”', '’']);

    // 2行目のスペース間隔設定
    const ITEM_INTERNAL_SPACE = ' '; // 項目内のスペース数
    const ITEM_BETWEEN_SPACE = ' ';  // 項目間のスペース数

    // Replace 1+ contiguous spaces (full or half width) with ITEM_INTERNAL_SPACE
    function formatItemSpace(val) {
        if (!val) return '';
        return val.trim().replace(/[\s\u3000]+/g, ITEM_INTERNAL_SPACE);
    }

    // Line 2 Detail Controls Sync (6 items)
    function syncLine2FromDetails() {
        const parts = [];
        if (state.detailEnabled.course && state.detailCourse) {
            const val = formatItemSpace(localizeDetailValue('course', state.detailCourse, currentLang));
            if (val) parts.push(val);
        }
        if (state.detailEnabled.fieldType && state.detailFieldType) {
            const val = formatItemSpace(localizeDetailValue('fieldType', state.detailFieldType, currentLang));
            if (val) parts.push(val);
        }
        if (state.detailEnabled.direction && state.detailDirection) {
            const val = formatItemSpace(localizeDetailValue('direction', state.detailDirection, currentLang));
            if (val) parts.push(val);
        }
        if (state.detailEnabled.dist && state.detailDist) {
            const val = formatItemSpace(state.detailDist);
            if (val) parts.push(val);
        }
        if (state.detailEnabled.weather && state.detailWeather) {
            const val = formatItemSpace(localizeDetailValue('weather', state.detailWeather, currentLang));
            if (val) parts.push(val);
        }
        if (state.detailEnabled.condition && state.detailCondition) {
            const val = formatItemSpace(localizeDetailValue('condition', state.detailCondition, currentLang));
            if (val) parts.push(val);
        }

        const joined = parts.join(ITEM_BETWEEN_SPACE);
        state.textLine2 = joined;
        validateAllInputs();
    }

    const hasBeenCustomCleared = { detailCourse: false, detailFieldType: false, detailDist: false, detailCondition: false };

    let savedPreObihiroDetails = null;
    let previousCourseVal = '';

    function getAutoDirection(courseName, distStr) {
        if (!courseName) return null;
        const c = courseName.trim();
        const distNum = parseInt(String(distStr).replace(/[^\d]/g, ''), 10);

        // 直線: 新潟 (1000mの場合)
        if (c === '新潟' && distNum === 1000) {
            return '直線';
        }

        // CSVマップの参照
        if (racecourseMap[c]) {
            return racecourseMap[c];
        }

        // フォールバック (JSON未読込時)
        const rightCourses = ['札幌', '函館', '福島', '中山', '京都', '阪神', '小倉', '門別', '水沢', '大井', '金沢', '笠松', '名古屋', '園田', '姫路', '高知', '佐賀', 'アスコット', 'グッドウッド', 'シャティン', 'シャンティイ', 'ドーヴィル', 'ニューマーケット', 'ハッピーバレー', 'ランドウィック', 'ローズヒル', 'ロンシャン'];
        if (rightCourses.includes(c)) {
            return '右';
        }

        const leftCourses = ['新潟', '東京', '中京', '盛岡', '浦和', '船橋', '川崎', 'アブドゥルアジーズ', 'ヴェリフェディ', 'ガルフストリーム', 'キーンランド', 'クランジ', 'コーフィールド', 'サラトガ', 'サンクルー', 'サンタアニタパーク', 'セランゴール', 'ソウル', 'チャーチルダウンズ', 'デルマー', 'ナドアルシバ', 'ピムリコ', 'フレミントン', 'ベルモントパーク', 'ムーニーバレー', 'メイダン', 'ヨーク', 'レパーズタウン'];
        if (leftCourses.includes(c)) {
            return '左';
        }

        return null;
    }

    function checkObihiroSpecial() {
        // 1. コース種別 (ばんえい)
        state.detailFieldType = 'ばんえい';
        updateSelectMatching('fieldTypeSelect', 'fieldTypeInput', 'ばんえい', null, 'fieldTypeCharHint');
        flashElement(document.getElementById('fieldTypeSelect'));

        // 2. 回り (直線)
        state.detailDirection = '直線';
        updateSelectMatching('directionSelect', null, '直線');
        flashElement(document.getElementById('directionSelect'));

        // 3. 距離 (200m)
        state.detailDist = '200m';
        updateSelectMatching('distSelect', 'distInput', '200m', 'distCustomWrapper');
        flashElement(document.getElementById('distSelect'));

        // 4. 馬場水分 (1.5%)
        state.detailCondition = '1.5%';
        updateSelectMatching('conditionSelect', 'conditionInput', '1.5%', 'conditionCustomWrapper');
        flashElement(document.getElementById('conditionSelect'));

        syncLine2FromDetails();
    }

    function autoUpdateDirection() {
        const courseVal = state.detailCourse || '';
        const distVal = state.detailDist || '';
        const targetDirection = getAutoDirection(courseVal, distVal);
        if (!targetDirection) return;

        const currentDirection = directionSelect ? directionSelect.value : (state.detailDirection || '');

        // 既に targetDirection を含む場合は更新しない（例: 「左」に対し「左内」「左外」等の場合は更新なし）
        if (currentDirection && currentDirection.includes(targetDirection)) {
            return;
        }

        state.detailDirection = targetDirection;
        updateSelectMatching('directionSelect', null, targetDirection);
        flashElement(document.getElementById('directionSelect'));
        syncLine2FromDetails();
    }

    function checkRestoreFromObihiro(newCourse, restoreAllFields = true) {
        const currentCourse = (newCourse || '').trim();
        if (previousCourseVal === '帯広' && currentCourse !== '帯広') {
            if (savedPreObihiroDetails) {
                if (restoreAllFields) {
                    if (savedPreObihiroDetails.fieldType) {
                        state.detailFieldType = savedPreObihiroDetails.fieldType;
                        updateSelectMatching('fieldTypeSelect', 'fieldTypeInput', savedPreObihiroDetails.fieldType, null, 'fieldTypeCharHint');
                        flashElement(document.getElementById('fieldTypeSelect'));
                    }
                    if (savedPreObihiroDetails.direction) {
                        state.detailDirection = savedPreObihiroDetails.direction;
                        updateSelectMatching('directionSelect', null, savedPreObihiroDetails.direction);
                        flashElement(document.getElementById('directionSelect'));
                    }
                    if (savedPreObihiroDetails.dist) {
                        state.detailDist = savedPreObihiroDetails.dist;
                        updateSelectMatching('distSelect', 'distInput', savedPreObihiroDetails.dist, 'distCustomWrapper');
                        flashElement(document.getElementById('distSelect'));
                    }
                }
                if (savedPreObihiroDetails.condition) {
                    state.detailCondition = savedPreObihiroDetails.condition;
                    updateSelectMatching('conditionSelect', 'conditionInput', savedPreObihiroDetails.condition, 'conditionCustomWrapper');
                    flashElement(document.getElementById('conditionSelect'));
                }
                savedPreObihiroDetails = null;
            }
        }
        previousCourseVal = currentCourse;
    }

    function onCourseOrDistChange() {
        const currentCourse = (state.detailCourse || '').trim();

        // 他のコースから「帯広」に変更された「その瞬間」のみ一括プリセットを設定
        if (currentCourse === '帯広') {
            if (previousCourseVal !== '帯広') {
                savedPreObihiroDetails = {
                    fieldType: state.detailFieldType,
                    direction: state.detailDirection,
                    dist: state.detailDist,
                    condition: state.detailCondition
                };
                checkObihiroSpecial();
            }
            previousCourseVal = currentCourse;
            return;
        }

        // 「帯広」から他コースに変更された場合、帯広変更前の状態に復元
        checkRestoreFromObihiro(currentCourse, true);
        autoUpdateDirection();
    }

    function setupCustomDetailPair(selectEl, inputEl, stateProp, wrapperEl = null, hintEl = null, onUpdate = null) {
        if (!selectEl) return;
        const boxEl = selectEl.closest('.detail-item-box');
        const category = stateProp === 'detailCourse' ? 'course' : (stateProp === 'detailFieldType' ? 'fieldType' : null);

        selectEl.addEventListener('change', (e) => {
            const val = e.target.value;
            const targetDisplayEl = wrapperEl || inputEl;

            if (val === 'custom') {
                if (boxEl) boxEl.classList.add('is-custom');
                if (targetDisplayEl) targetDisplayEl.style.display = 'block';
                if (hintEl) hintEl.style.display = 'block';
                if (inputEl) {
                    if (!hasBeenCustomCleared[stateProp]) {
                        inputEl.value = '';
                        state[stateProp] = '';
                        hasBeenCustomCleared[stateProp] = true;
                    } else {
                        if (stateProp === 'detailDist') {
                            const digitsOnly = inputEl.value.replace(/[^\d]/g, '');
                            inputEl.value = digitsOnly;
                            state[stateProp] = digitsOnly ? digitsOnly + 'm' : '';
                        } else if (stateProp === 'detailCondition') {
                            let cleanVal = inputEl.value.replace(/[^\d.]/g, '');
                            const parts = cleanVal.split('.');
                            if (parts.length > 2) cleanVal = parts[0] + '.' + parts.slice(1).join('');
                            inputEl.value = cleanVal;
                            state[stateProp] = cleanVal ? cleanVal + '%' : '';
                        } else if (category) {
                            const localized = translateKnownDetailValue(category, inputEl.value, currentLang);
                            inputEl.value = localized;
                            state[stateProp] = toCanonicalDetailValue(category, localized);
                        } else {
                            state[stateProp] = inputEl.value;
                        }
                    }
                    inputEl.focus();
                }
            } else {
                if (boxEl) boxEl.classList.remove('is-custom');
                if (targetDisplayEl) targetDisplayEl.style.display = 'none';
                if (hintEl) hintEl.style.display = 'none';
                state[stateProp] = val;
                if (inputEl) {
                    inputEl.value = category ? localizeDetailValue(category, val, currentLang) : val;
                }
            }
            syncLine2FromDetails();
            if (typeof onUpdate === 'function') onUpdate();
        });

        if (inputEl) {
            inputEl.addEventListener('input', (e) => {
                if (stateProp === 'detailDist') {
                    let digitsOnly = e.target.value.replace(/[^\d]/g, '');
                    if (digitsOnly !== e.target.value) {
                        e.target.value = digitsOnly;
                    }
                    state[stateProp] = digitsOnly ? digitsOnly + 'm' : '';
                } else if (stateProp === 'detailCondition') {
                    let cleanVal = e.target.value.replace(/[^\d.]/g, '');
                    const parts = cleanVal.split('.');
                    if (parts.length > 2) cleanVal = parts[0] + '.' + parts.slice(1).join('');
                    if (cleanVal !== e.target.value) {
                        e.target.value = cleanVal;
                    }
                    state[stateProp] = cleanVal ? cleanVal + '%' : '';
                } else if (category) {
                    state[stateProp] = toCanonicalDetailValue(category, e.target.value);
                } else {
                    state[stateProp] = e.target.value;
                }
                syncLine2FromDetails();
                if (typeof onUpdate === 'function') onUpdate();
            });
        }
    }

    function setupStandardDetailSelect(selectEl, stateProp) {
        if (!selectEl) return;
        selectEl.addEventListener('change', (e) => {
            state[stateProp] = e.target.value;
            syncLine2FromDetails();
        });
    }

    function updateSelectMatching(selectId, inputId, val, wrapperId, hintId) {
        const selectEl = document.getElementById(selectId);
        const inputEl = document.getElementById(inputId);
        const wrapperEl = wrapperId ? document.getElementById(wrapperId) : null;
        if (!selectEl) return;
        const boxEl = selectEl.closest('.detail-item-box');
        const defaultHintId = selectId === 'courseSelect'
            ? 'courseCharHint'
            : (selectId === 'fieldTypeSelect' ? 'fieldTypeCharHint' : null);
        const hintEl = hintId
            ? (typeof hintId === 'string' ? document.getElementById(hintId) : hintId)
            : (defaultHintId ? document.getElementById(defaultHintId) : (boxEl ? boxEl.querySelector('.input-char-hint') : null));

        const category = selectId === 'courseSelect' ? 'course' : (selectId === 'fieldTypeSelect' ? 'fieldType' : null);
        const localizedInputVal = (category && val) ? localizeDetailValue(category, val, currentLang) : val;

        const targetDisplayEl = wrapperEl || inputEl;
        const matchingOption = Array.from(selectEl.options).find(opt => opt.value === val);

        if (matchingOption) {
            selectEl.value = matchingOption.value;
            if (boxEl) boxEl.classList.remove('is-custom');
            if (inputEl) {
                if (selectId === 'distSelect' && val) {
                    inputEl.value = val.replace(/[^\d]/g, '');
                } else if (selectId === 'conditionSelect' && val) {
                    inputEl.value = val.replace(/[^\d.]/g, '');
                } else {
                    inputEl.value = localizedInputVal;
                }
            }
            if (targetDisplayEl) targetDisplayEl.style.display = 'none';
            if (hintEl) hintEl.style.display = 'none';
        } else if (Array.from(selectEl.options).some(opt => opt.value === 'custom')) {
            selectEl.value = 'custom';
            if (boxEl) boxEl.classList.add('is-custom');
            if (inputEl) {
                if (selectId === 'distSelect' && val) {
                    inputEl.value = val.replace(/[^\d]/g, '');
                } else if (selectId === 'conditionSelect' && val) {
                    inputEl.value = val.replace(/[^\d.]/g, '');
                } else {
                    inputEl.value = localizedInputVal || '';
                }
            }
            if (targetDisplayEl) targetDisplayEl.style.display = 'block';
            if (hintEl) hintEl.style.display = 'block';
        }
        if (selectEl._updateDropdownDisplay) {
            selectEl._updateDropdownDisplay();
        }
    }

    const flashTimeouts = new WeakMap();

    function flashElement(el) {
        if (!el) return;
        let target = el;
        if (el._customDropdown) {
            target = el._customDropdown.querySelector('.dropdown-trigger') || el;
        }
        if (flashTimeouts.has(target)) {
            clearTimeout(flashTimeouts.get(target));
        }
        target.classList.remove('flash-updated');
        void target.offsetWidth;
        target.classList.add('flash-updated');
        const timerId = setTimeout(() => {
            target.classList.remove('flash-updated');
            flashTimeouts.delete(target);
        }, 1050);
        flashTimeouts.set(target, timerId);
    }

    function attachCustomScrollbar(scrollEl, variantClass = '') {
        if (!scrollEl || scrollEl._customScrollbarTrack) return;
        const parent = scrollEl.parentNode;
        if (!parent || typeof parent.insertBefore !== 'function') return;

        const track = document.createElement('div');
        track.className = `custom-scrollbar-track ${variantClass}`.trim();
        track.setAttribute('aria-hidden', 'true');

        const thumb = document.createElement('div');
        thumb.className = 'custom-scrollbar-thumb';
        track.appendChild(thumb);

        parent.insertBefore(track, scrollEl.nextSibling || null);

        let isDragging = false;
        let dragStartY = 0;
        let dragStartScrollTop = 0;
        let cachedTrackH = 0;
        let cachedThumbH = 24;

        function update() {
            const dropdownParent = parent.classList && parent.classList.contains('custom-dropdown') ? parent : null;
            const isHidden = scrollEl.style.display === 'none'
                || (dropdownParent && !dropdownParent.classList.contains('open'))
                || (scrollEl.offsetHeight || 0) === 0
                || (scrollEl.clientHeight || 0) === 0;

            const scrollable = (scrollEl.scrollHeight || 0) - (scrollEl.clientHeight || 0);
            if (isHidden || scrollable <= 1) {
                track.style.display = 'none';
                scrollEl.classList.remove('has-custom-scrollbar');
                return;
            }

            scrollEl.classList.add('has-custom-scrollbar');
            const insetY = 5;
            const insetRight = 4;
            const trackW = 6;
            const trackH = Math.max(0, (scrollEl.offsetHeight || 0) - insetY * 2);
            cachedTrackH = trackH;

            track.style.top = `${(scrollEl.offsetTop || 0) + insetY}px`;
            track.style.left = `${(scrollEl.offsetLeft || 0) + (scrollEl.offsetWidth || 0) - trackW - insetRight}px`;
            track.style.height = `${trackH}px`;
            track.style.display = 'block';

            const ratio = scrollEl.clientHeight / scrollEl.scrollHeight;
            const thumbH = Math.min(trackH, Math.max(24, Math.round(trackH * ratio)));
            cachedThumbH = thumbH;

            const maxThumbTop = Math.max(0, trackH - thumbH);
            const clampedScrollTop = Math.max(0, Math.min(scrollable, scrollEl.scrollTop || 0));
            const thumbTop = Math.round((clampedScrollTop / scrollable) * maxThumbTop);

            thumb.style.height = `${thumbH}px`;
            thumb.style.transform = `translateY(${thumbTop}px)`;
        }

        function onPointerMove(e) {
            if (!isDragging) return;
            const scrollable = (scrollEl.scrollHeight || 0) - (scrollEl.clientHeight || 0);
            const maxThumbTop = Math.max(1, cachedTrackH - cachedThumbH);
            const deltaY = e.clientY - dragStartY;
            scrollEl.scrollTop = Math.max(0, Math.min(scrollable, dragStartScrollTop + (deltaY / maxThumbTop) * scrollable));
        }

        function stopDragging(e) {
            if (!isDragging) return;
            isDragging = false;
            track.classList.remove('is-dragging');
            if (e && track.releasePointerCapture && e.pointerId !== undefined) {
                try { track.releasePointerCapture(e.pointerId); } catch (_) { }
            }
            if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
                document.removeEventListener('pointermove', onPointerMove);
                document.removeEventListener('pointerup', stopDragging);
                document.removeEventListener('pointercancel', stopDragging);
            }
        }

        if (typeof scrollEl.addEventListener === 'function') {
            scrollEl.addEventListener('scroll', update, { passive: true });
        }

        if (typeof track.addEventListener === 'function') {
            track.addEventListener('mousedown', (e) => {
                e.preventDefault();
                e.stopPropagation();
            });

            track.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const scrollable = (scrollEl.scrollHeight || 0) - (scrollEl.clientHeight || 0);
                if (scrollable <= 1) return;

                if (e.target !== thumb && typeof track.getBoundingClientRect === 'function') {
                    const rect = track.getBoundingClientRect();
                    const clickY = e.clientY - rect.top;
                    const maxThumbTop = Math.max(1, cachedTrackH - cachedThumbH);
                    const targetThumbTop = Math.max(0, Math.min(maxThumbTop, clickY - cachedThumbH / 2));
                    scrollEl.scrollTop = (targetThumbTop / maxThumbTop) * scrollable;
                }

                isDragging = true;
                dragStartY = e.clientY;
                dragStartScrollTop = scrollEl.scrollTop || 0;
                track.classList.add('is-dragging');
                if (track.setPointerCapture && e.pointerId !== undefined) {
                    try { track.setPointerCapture(e.pointerId); } catch (_) { }
                }
                if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
                    document.addEventListener('pointermove', onPointerMove);
                    document.addEventListener('pointerup', stopDragging);
                    document.addEventListener('pointercancel', stopDragging);
                }
            });
        }

        if (typeof ResizeObserver !== 'undefined') {
            const ro = new ResizeObserver(update);
            ro.observe(scrollEl);
        }

        if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
            window.addEventListener('resize', update);
        }

        scrollEl._customScrollbarTrack = track;
        scrollEl._updateCustomScrollbar = update;
    }

    function scrollActiveItemToCenter(menu) {
        if (!menu) return;
        const activeItem = menu.querySelector('.dropdown-item.active');
        if (activeItem) {
            requestAnimationFrame(() => {
                const targetScrollTop = activeItem.offsetTop - (menu.clientHeight / 2) + (activeItem.clientHeight / 2);
                menu.scrollTop = targetScrollTop;
                if (menu._updateCustomScrollbar) menu._updateCustomScrollbar();
            });
        }
    }

    function enhanceSelectToCustomDropdown(selectEl) {
        if (!selectEl || selectEl._customDropdown) return;

        selectEl.style.display = 'none';

        const dropdown = document.createElement('div');
        dropdown.className = 'custom-dropdown';
        dropdown.classList.add('custom-dropdown');
        dropdown.id = selectEl.id + 'Dropdown';

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'dropdown-trigger';
        trigger.id = selectEl.id + 'Trigger';
        trigger.setAttribute('aria-haspopup', 'listbox');
        trigger.setAttribute('aria-expanded', 'false');

        const selectedText = document.createElement('span');
        selectedText.className = 'dropdown-selected-text';
        selectedText.id = selectEl.id + 'SelectedText';

        const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        chevron.setAttribute('class', 'dropdown-chevron');
        chevron.setAttribute('viewBox', '0 0 24 24');
        chevron.setAttribute('width', '14');
        chevron.setAttribute('height', '14');
        chevron.setAttribute('fill', 'none');
        chevron.setAttribute('stroke', 'currentColor');
        chevron.setAttribute('stroke-width', '2');
        chevron.setAttribute('stroke-linecap', 'round');
        chevron.setAttribute('stroke-linejoin', 'round');
        chevron.innerHTML = '<path d="M6 9l6 6 6-6" />';

        trigger.appendChild(selectedText);
        trigger.appendChild(chevron);
        dropdown.appendChild(trigger);

        const menu = document.createElement('div');
        menu.className = 'dropdown-menu';
        menu.id = selectEl.id + 'Menu';
        menu.setAttribute('role', 'listbox');
        dropdown.appendChild(menu);

        function appendDropdownOption(value, label, extraClass = '') {
            const item = document.createElement('button');
            item.type = 'button';
            item.className = 'dropdown-item' + (value === selectEl.value ? ' active' : '') + (extraClass ? ` ${extraClass}` : '');
            item.dataset.value = value;
            item.textContent = label;
            item.setAttribute('role', 'option');

            item.addEventListener('click', (e) => {
                e.stopPropagation();
                if (selectEl.value !== value) {
                    selectEl.value = value;
                    selectEl.dispatchEvent(new Event('change', { bubbles: true }));
                }
                closeDropdown();
            });

            menu.appendChild(item);
        }

        function appendDropdownHeader(label) {
            const headerDiv = document.createElement('div');
            headerDiv.className = 'dropdown-header';
            headerDiv.textContent = label;
            menu.appendChild(headerDiv);
        }

        function populateItems() {
            menu.innerHTML = '';
            const optionGroups = Array.isArray(selectEl._optionGroups) ? selectEl._optionGroups : null;
            const optgroupEls = !optionGroups && selectEl.children
                ? Array.from(selectEl.children).filter(el => el && el.tagName === 'OPTGROUP')
                : [];

            if (optionGroups && optionGroups.length > 0) {
                menu.classList.add('has-headers');
                optionGroups.forEach(group => {
                    const groupLabel = currentLang === 'en' ? (group.group_en || group.group) : (group.group || group.group_en);
                    if (groupLabel) appendDropdownHeader(groupLabel);
                    (group.items || []).forEach(entry => {
                        const val = typeof entry === 'object' ? entry.name : entry;
                        const label = currentLang === 'en'
                            ? ((typeof entry === 'object' ? entry.name_en : null) || localizeDetailValue('course', val, 'en'))
                            : val;
                        appendDropdownOption(val, label);
                    });
                });
                const customOpt = Array.from(selectEl.options).find(opt => opt.value === 'custom');
                if (customOpt) {
                    appendDropdownOption(customOpt.value, customOpt.textContent, 'dropdown-item-custom-divider');
                }
            } else if (optgroupEls.length > 0) {
                menu.classList.add('has-headers');
                Array.from(selectEl.children).forEach(child => {
                    if (child.tagName === 'OPTGROUP') {
                        const groupLabel = currentLang === 'en'
                            ? (child.getAttribute('data-group-en') || child.getAttribute('label') || child.label || '')
                            : (child.getAttribute('data-group-ja') || child.getAttribute('label') || child.label || '');
                        if (groupLabel) appendDropdownHeader(groupLabel);
                        Array.from(child.children || []).forEach(opt => {
                            if (opt.tagName === 'OPTION') {
                                appendDropdownOption(opt.value, opt.textContent);
                            }
                        });
                    } else if (child.tagName === 'OPTION') {
                        const extraClass = child.value === 'custom' ? 'dropdown-item-custom-divider' : '';
                        appendDropdownOption(child.value, child.textContent, extraClass);
                    }
                });
            } else {
                menu.classList.remove('has-headers');
                Array.from(selectEl.options).forEach(opt => {
                    appendDropdownOption(opt.value, opt.textContent);
                });
            }

            updateSelectedDisplay();
            if (menu._updateCustomScrollbar) {
                menu._updateCustomScrollbar();
            }
        }

        function updateSelectedDisplay() {
            const selectedOpt = selectEl.options[selectEl.selectedIndex] || selectEl.options[0];
            if (selectedOpt) {
                selectedText.textContent = selectedOpt.textContent;
            }
            menu.querySelectorAll('.dropdown-item').forEach(item => {
                if (item.dataset.value === selectEl.value) {
                    item.classList.add('active');
                } else {
                    item.classList.remove('active');
                }
            });
        }

        function openDropdown() {
            document.querySelectorAll('.custom-dropdown.open').forEach(d => {
                if (d !== dropdown) {
                    d.classList.remove('open');
                    d.querySelector('.dropdown-trigger')?.setAttribute('aria-expanded', 'false');
                    d.closest('.detail-item-box')?.classList.remove('is-dropdown-open');
                    d.querySelector('.dropdown-menu')?._updateCustomScrollbar?.();
                }
            });
            dropdown.classList.add('open');
            trigger.setAttribute('aria-expanded', 'true');
            dropdown.closest('.detail-item-box')?.classList.add('is-dropdown-open');
            if (menu._updateCustomScrollbar) {
                menu._updateCustomScrollbar();
                requestAnimationFrame(() => menu._updateCustomScrollbar?.());
            }
            scrollActiveItemToCenter(menu);
        }

        function closeDropdown() {
            dropdown.classList.remove('open');
            trigger.setAttribute('aria-expanded', 'false');
            dropdown.closest('.detail-item-box')?.classList.remove('is-dropdown-open');
            if (menu._updateCustomScrollbar) menu._updateCustomScrollbar();
        }

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = dropdown.classList.contains('open');
            if (isOpen) {
                closeDropdown();
            } else {
                openDropdown();
            }
        });

        selectEl.addEventListener('change', () => {
            updateSelectedDisplay();
        });

        populateItems();

        selectEl.parentNode.insertBefore(dropdown, selectEl.nextSibling);
        attachCustomScrollbar(menu, 'custom-scrollbar-track--dropdown');

        selectEl._customDropdown = dropdown;
        selectEl._updateDropdownDisplay = updateSelectedDisplay;
        selectEl._populateDropdownItems = populateItems;
    }

    function initCustomDropdowns() {
        const selectElements = [
            document.getElementById('courseSelect'),
            document.getElementById('fieldTypeSelect'),
            document.getElementById('directionSelect'),
            document.getElementById('distSelect'),
            document.getElementById('weatherSelect'),
            document.getElementById('conditionSelect')
        ];

        selectElements.forEach(selectEl => {
            if (!selectEl) return;
            enhanceSelectToCustomDropdown(selectEl);
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.custom-dropdown')) {
                document.querySelectorAll('.custom-dropdown.open').forEach(d => {
                    d.classList.remove('open');
                    d.querySelector('.dropdown-trigger')?.setAttribute('aria-expanded', 'false');
                    d.closest('.detail-item-box')?.classList.remove('is-dropdown-open');
                    d.querySelector('.dropdown-menu')?._updateCustomScrollbar?.();
                });
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.custom-dropdown.open').forEach(d => {
                    d.classList.remove('open');
                    d.querySelector('.dropdown-trigger')?.setAttribute('aria-expanded', 'false');
                    d.closest('.detail-item-box')?.classList.remove('is-dropdown-open');
                    d.querySelector('.dropdown-menu')?._updateCustomScrollbar?.();
                });
            }
        });
    }

    let allRaceGroups = [];
    let activeRaceGroup = null;
    let activeEditionKey = '';

    function localizeDetailSelectOptions(lang = currentLang) {
        const selectConfigs = [
            { el: courseSelect, category: 'course', customKey: 'customOptionLabel' },
            { el: fieldTypeSelect, category: 'fieldType', customKey: 'customOptionLabel' },
            { el: directionSelect, category: 'direction', customKey: null },
            { el: distSelect, category: null, customKey: 'customOptionLabel' },
            { el: weatherSelect, category: 'weather', customKey: null },
            { el: conditionSelect, category: 'condition', customKey: 'moistureOptionLabel' }
        ];

        selectConfigs.forEach(({ el, category, customKey }) => {
            if (!el) return;
            if (el.children && typeof el.children.length === 'number') {
                Array.from(el.children).forEach(child => {
                    if (child && child.tagName === 'OPTGROUP') {
                        const grpLabel = lang === 'en'
                            ? (child.getAttribute('data-group-en') || child.getAttribute('data-group-ja') || child.label || '')
                            : (child.getAttribute('data-group-ja') || child.getAttribute('data-group-en') || child.label || '');
                        if (grpLabel) {
                            child.label = grpLabel;
                            child.setAttribute('label', grpLabel);
                        }
                    }
                });
            }
            Array.from(el.options).forEach(opt => {
                if (opt.value === 'custom' && customKey) {
                    opt.textContent = t(customKey);
                } else if (category) {
                    opt.textContent = localizeDetailValue(category, opt.value, lang);
                }
            });
            if (el._populateDropdownItems) {
                el._populateDropdownItems();
            }
        });

        if (courseInput && courseInput.value) {
            courseInput.value = translateKnownDetailValue('course', courseInput.value, lang);
        }
        if (fieldTypeInput && fieldTypeInput.value) {
            fieldTypeInput.value = translateKnownDetailValue('fieldType', fieldTypeInput.value, lang);
        }
    }

    function applyLanguage(lang, { persist = false } = {}) {
        const normalizedLang = lang === 'en' ? 'en' : 'ja';
        currentLang = normalizedLang;

        if (typeof document !== 'undefined') {
            if (document.documentElement) {
                document.documentElement.lang = normalizedLang;
            }
            document.title = t('pageTitle');
        }

        if (persist) {
            try {
                if (typeof localStorage !== 'undefined') {
                    localStorage.setItem(LANG_STORAGE_KEY, normalizedLang);
                }
            } catch (e) { }
        }

        if (langBtnJa) {
            const isJa = normalizedLang === 'ja';
            langBtnJa.classList.toggle('is-active', isJa);
            langBtnJa.setAttribute('aria-pressed', isJa ? 'true' : 'false');
        }
        if (langBtnEn) {
            const isEn = normalizedLang === 'en';
            langBtnEn.classList.toggle('is-active', isEn);
            langBtnEn.setAttribute('aria-pressed', isEn ? 'true' : 'false');
        }

        if (typeof document !== 'undefined' && typeof document.querySelectorAll === 'function') {
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (key) el.textContent = t(key);
            });
            document.querySelectorAll('[data-i18n-html]').forEach(el => {
                const key = el.getAttribute('data-i18n-html');
                if (key) el.innerHTML = t(key);
            });
            document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
                const key = el.getAttribute('data-i18n-placeholder');
                if (key) el.setAttribute('placeholder', t(key));
            });
            document.querySelectorAll('[data-i18n-title]').forEach(el => {
                const key = el.getAttribute('data-i18n-title');
                if (key) el.setAttribute('title', t(key));
            });
            document.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
                const key = el.getAttribute('data-i18n-aria-label');
                if (key) el.setAttribute('aria-label', t(key));
            });
            document.querySelectorAll('[data-i18n-alt]').forEach(el => {
                const key = el.getAttribute('data-i18n-alt');
                if (key) el.setAttribute('alt', t(key));
            });
        }

        if (presetChips) {
            presetChips.forEach(chip => {
                const label = normalizedLang === 'en'
                    ? (chip.getAttribute('data-label-en') || chip.getAttribute('data-preset-en') || chip.textContent)
                    : (chip.getAttribute('data-label-ja') || chip.getAttribute('data-preset') || chip.textContent);
                if (label) chip.textContent = label;
            });
        }

        if (!hasUserEditedLine1 && textLine1Input) {
            const defaultName = DEFAULT_RACE_NAME_BY_LANG[normalizedLang] || '東京優駿';
            textLine1Input.value = defaultName;
            state.textLine1 = defaultName;
            if (clearRaceInputBtn) {
                clearRaceInputBtn.style.display = defaultName ? 'block' : 'none';
            }
        }

        localizeDetailSelectOptions(normalizedLang);
        updateLine1CharCount();
        syncLine2FromDetails();

        if (activeRaceGroup && raceVariantPanel && raceVariantPanel.style.display !== 'none') {
            renderRaceVariantPanel(activeRaceGroup, state.textLine1, null);
        }

        if (raceSuggestionsBox && raceSuggestionsBox.style.display !== 'none' && typeof window._rerenderRaceSuggestions === 'function') {
            window._rerenderRaceSuggestions();
        }
    }

    const distCustomWrapper = document.getElementById('distCustomWrapper');
    const conditionCustomWrapper = document.getElementById('conditionCustomWrapper');

    setupCustomDetailPair(courseSelect, courseInput, 'detailCourse', null, courseCharHint, onCourseOrDistChange);
    setupCustomDetailPair(fieldTypeSelect, fieldTypeInput, 'detailFieldType', null, fieldTypeCharHint);
    setupStandardDetailSelect(directionSelect, 'detailDirection');
    setupCustomDetailPair(distSelect, distInput, 'detailDist', distCustomWrapper, null, onCourseOrDistChange);
    setupStandardDetailSelect(weatherSelect, 'detailWeather');
    setupCustomDetailPair(conditionSelect, conditionInput, 'detailCondition', conditionCustomWrapper);

    initCustomDropdowns();

    if (langBtnJa) {
        langBtnJa.addEventListener('click', () => applyLanguage('ja', { persist: true }));
    }
    if (langBtnEn) {
        langBtnEn.addEventListener('click', () => applyLanguage('en', { persist: true }));
    }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
        window.addEventListener('storage', (e) => {
            if (e.key === LANG_STORAGE_KEY && (e.newValue === 'ja' || e.newValue === 'en')) {
                applyLanguage(e.newValue, { persist: false });
            }
        });
    }

    // Detail item enable checkboxes setup
    const enableCheckboxes = {
        course: document.getElementById('enableCourse'),
        fieldType: document.getElementById('enableFieldType'),
        direction: document.getElementById('enableDirection'),
        dist: document.getElementById('enableDist'),
        weather: document.getElementById('enableWeather'),
        condition: document.getElementById('enableCondition')
    };

    const detailBoxes = {
        course: document.getElementById('detailBoxCourse'),
        fieldType: document.getElementById('detailBoxFieldType'),
        direction: document.getElementById('detailBoxDirection'),
        dist: document.getElementById('detailBoxDist'),
        weather: document.getElementById('detailBoxWeather'),
        condition: document.getElementById('detailBoxCondition')
    };

    Object.entries(enableCheckboxes).forEach(([key, cb]) => {
        if (!cb) return;
        cb.addEventListener('change', (e) => {
            state.detailEnabled[key] = e.target.checked;
            if (detailBoxes[key]) {
                if (e.target.checked) {
                    detailBoxes[key].classList.remove('is-disabled');
                } else {
                    detailBoxes[key].classList.add('is-disabled');
                }
            }
            syncLine2FromDetails();
        });
    });

    // カスタムショートカットリンクのイベント設定
    document.querySelectorAll('.custom-shortcut-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.dataset.target;
            const selectEl = document.getElementById(targetId);
            if (selectEl) {
                selectEl.value = 'custom';
                selectEl.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
    });

    // Initial UI Language & Line 2 Sync
    applyLanguage(currentLang, { persist: false });

    // --- Option List JSON Logic (Racecourses & Sections) ---
    let racecourseMap = {};

    function applyRacecourseOptionGroups(groups) {
        if (!Array.isArray(groups) || groups.length === 0) return;

        groups.forEach(group => {
            (group.items || []).forEach(item => {
                const name = item && item.name ? item.name.trim() : '';
                if (!name) return;
                if (item.direction) {
                    racecourseMap[name] = item.direction.trim();
                }
                if (item.name_en) {
                    COURSE_EN_MAP[name] = item.name_en.trim();
                }
            });
        });

        if (!courseSelect) return;
        const currentCourseVal = courseSelect.value || state.detailCourse || '東京';
        courseSelect._optionGroups = groups;

        if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
            const existingCustomOpt = Array.from(courseSelect.options || []).find(opt => opt.value === 'custom');
            const newFlatOptions = [];
            courseSelect.innerHTML = '';

            groups.forEach(group => {
                const optgroup = document.createElement('optgroup');
                const jaLabel = group.group || '';
                const enLabel = group.group_en || jaLabel;
                const grpLabel = currentLang === 'en' ? enLabel : jaLabel;
                optgroup.label = grpLabel;
                optgroup.setAttribute('label', grpLabel);
                optgroup.setAttribute('data-group-ja', jaLabel);
                optgroup.setAttribute('data-group-en', enLabel);

                (group.items || []).forEach(item => {
                    const name = item && item.name ? item.name.trim() : '';
                    if (!name) return;
                    const opt = document.createElement('option');
                    opt.value = name;
                    opt.textContent = currentLang === 'en' ? (item.name_en || localizeDetailValue('course', name, 'en')) : name;
                    optgroup.appendChild(opt);
                    newFlatOptions.push(opt);
                });

                courseSelect.appendChild(optgroup);
            });

            const customOpt = document.createElement('option');
            customOpt.value = 'custom';
            customOpt.textContent = t('customOptionLabel');
            courseSelect.appendChild(customOpt);
            newFlatOptions.push(customOpt);

            // Ensure mock select elements in tests keep .options synced
            if (Array.isArray(courseSelect.options) && !courseSelect.options.includes(customOpt)) {
                courseSelect.options = newFlatOptions;
            }
            if (Array.from(courseSelect.options || []).some(opt => opt.value === currentCourseVal)) {
                courseSelect.value = currentCourseVal;
            } else if (existingCustomOpt && currentCourseVal === 'custom') {
                courseSelect.value = 'custom';
            }
        }

        localizeDetailSelectOptions(currentLang);
    }

    async function loadOptionList() {
        try {
            const versionBadge = document.querySelector('.version-badge');
            const version = versionBadge ? versionBadge.textContent.trim().replace(/^v/, '') : '';
            const queryParam = version ? `?v=${version}` : '';

            const response = await fetch(`data/option_list.json${queryParam}`);
            if (!response.ok) return;

            const data = typeof response.json === 'function'
                ? await response.json()
                : JSON.parse(await response.text());

            if (data && Array.isArray(data.racecourse_name)) {
                applyRacecourseOptionGroups(data.racecourse_name);
            }
        } catch (err) {
            console.warn('Could not load option_list.json:', err);
        }
    }

    // --- Race List CSV & Autocomplete Suggestion Logic ---

    function mapCsvGradeToUiGrade(grade, source) {
        if (!grade) return '';
        const g = grade.trim();
        if (!g || g === '--') return '';

        if (!source || source === 'uma') {
            if (g === 'G1' || g === 'G2' || g === 'G3' || g === 'OP' || g === 'EX') return g;
            if (g === 'Pre-OP') return 'Pre-OP';
            return '';
        }

        const prefixMap = {
            jra: 'JRA',
            nar: 'NAR',
            overseas: t('overseasBadgePrefix')
        };
        const prefix = prefixMap[source] || '';
        return prefix ? `${prefix} ${g}` : g;
    }

    function getGradeBadgeClass(grade) {
        if (!grade) return 'op';
        const g = grade.trim().toUpperCase();
        if (['G1', 'JPN1', 'BG1', 'H1', 'M1', 'S1', 'SP1', '重賞1'].includes(g)) return 'g1';
        if (['G2', 'JPN2', 'BG2', 'H2', 'M2', 'S2', 'SP2', '重賞2'].includes(g)) return 'g2';
        if (['G3', 'JPN3', 'BG3', 'H3', 'M3', 'S3', 'SP3'].includes(g)) return 'g3';
        if (g === 'EX') return 'ex';
        if (g === 'PRE-OP') return 'pre_op';
        return 'op';
    }

    function getDirectionLabel(dirRaw) {
        if (!dirRaw) return '';
        const d = dirRaw.trim();
        if (d === '左' || d === '右' || d === '直線' || d === '左内' || d === '左外' || d === '右内' || d === '右外') {
            return d;
        }
        if (d.includes('直線') || d.includes('直')) return '直線';
        if (d.includes('左内')) return '左内';
        if (d.includes('左外')) return '左外';
        if (d.includes('右内')) return '右内';
        if (d.includes('右外')) return '右外';
        if (d.includes('左') || d.toLowerCase().includes('left')) return '左';
        if (d.includes('右') || d.toLowerCase().includes('right')) return '右';
        return d;
    }

    function isDirectionCompatible(dirOther, dirUma) {
        if (!dirOther || !dirUma) return dirOther === dirUma;
        if (dirOther === dirUma) return true;
        if (dirUma.startsWith(dirOther)) return true;
        return false;
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function splitPipeValues(str) {
        if (!str) return [];
        return String(str)
            .split('|')
            .map(s => s.trim())
            .filter(Boolean);
    }

    function expandRaceAbbrev(name) {
        if (!name) return '';
        return name
            .replace(/アメリカJCC/g, 'アメリカジョッキークラブカップ')
            .replace(/東スポ杯/g, '東京スポーツ杯')
            .replace(/F$/, 'フィリーズ')
            .replace(/S$/, 'ステークス')
            .replace(/C$/, 'カップ')
            .replace(/T$/, 'トロフィー')
            .replace(/H$/, 'ハンデキャップ');
    }

    function isSimpleAbbreviation(shortName, fullName) {
        if (!shortName || !fullName) return false;
        return expandRaceAbbrev(shortName) === fullName;
    }

    async function fetchCsvRows(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) return [];
            const csvText = await response.text();
            if (typeof Papa === 'undefined') return [];
            return Papa.parse(csvText, { header: true, skipEmptyLines: true }).data || [];
        } catch (e) {
            console.warn(`Could not load ${url}:`, e);
            return [];
        }
    }

    function getEditionKey(ed) {
        if (!ed) return '';
        return `${ed.track || ''}|${ed.fieldType || ''}|${ed.direction || ''}|${ed.distance || ''}`;
    }

    function hideRaceVariantPanel() {
        activeRaceGroup = null;
        activeEditionKey = '';
        if (raceVariantPanel) raceVariantPanel.style.display = 'none';
        if (raceNotationChips) raceNotationChips.innerHTML = '';
        if (raceEditionChips) raceEditionChips.innerHTML = '';
    }

    function applyRaceEdition(edition) {
        if (!edition) return;
        activeEditionKey = getEditionKey(edition);

        if (edition.track) {
            checkRestoreFromObihiro(edition.track, false);
            state.detailCourse = edition.track;
            updateSelectMatching('courseSelect', 'courseInput', edition.track, null, 'courseCharHint');
            flashElement(document.getElementById('courseSelect'));
        }

        if (edition.fieldType) {
            state.detailFieldType = edition.fieldType;
            updateSelectMatching('fieldTypeSelect', 'fieldTypeInput', edition.fieldType, null, 'fieldTypeCharHint');
            flashElement(document.getElementById('fieldTypeSelect'));
        }

        if (edition.direction) {
            state.detailDirection = edition.direction;
            updateSelectMatching('directionSelect', null, edition.direction);
            flashElement(document.getElementById('directionSelect'));
        }

        if (edition.distance) {
            state.detailDist = edition.distance;
            updateSelectMatching('distSelect', 'distInput', edition.distance, 'distCustomWrapper');
            flashElement(document.getElementById('distSelect'));
        }

        syncLine2FromDetails();
    }

    function renderRaceVariantPanel(group, currentName, currentEdition) {
        if (!raceVariantPanel) return;
        if (!group || (group.nameVariants.length <= 1 && group.editions.length <= 1)) {
            hideRaceVariantPanel();
            return;
        }

        activeRaceGroup = group;
        if (currentEdition) {
            activeEditionKey = getEditionKey(currentEdition);
        } else if (group.editions.length > 0 && !activeEditionKey) {
            activeEditionKey = getEditionKey(group.editions[0]);
        }

        if (raceVariantPanelTitle) {
            const firstEnVariant = currentLang === 'en' ? group.nameVariants.find(v => v.type === 'en') : null;
            const displayGroupName = (firstEnVariant && firstEnVariant.name) ? firstEnVariant.name : group.defaultName;
            raceVariantPanelTitle.textContent = t('variantPanelTitleWithRace', displayGroupName);
        }

        if (raceNotationRow && raceNotationChips) {
            raceNotationChips.innerHTML = '';
            if (group.nameVariants.length > 1) {
                raceNotationRow.style.display = 'flex';
                const normCurrent = normalizeText((currentName || state.textLine1 || '').trim());
                const orderedVariants = currentLang === 'en'
                    ? [
                        ...group.nameVariants.filter(v => v.type === 'en'),
                        ...group.nameVariants.filter(v => v.type !== 'en')
                    ]
                    : group.nameVariants;
                orderedVariants.forEach(variant => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    const isActive = normalizeText(variant.name) === normCurrent;
                    btn.className = 'variant-chip' + (isActive ? ' is-active' : '');
                    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
                    btn.textContent = variant.name;
                    btn.addEventListener('click', () => {
                        hasUserEditedLine1 = true;
                        textLine1Input.value = variant.name;
                        state.textLine1 = variant.name;
                        updateLine1CharCount();
                        if (clearRaceInputBtn) clearRaceInputBtn.style.display = 'block';
                        flashElement(textLine1Input);
                        validateAllInputs();
                        renderRaceVariantPanel(group, variant.name, null);
                    });
                    raceNotationChips.appendChild(btn);
                });
            } else {
                raceNotationRow.style.display = 'none';
            }
        }

        if (raceEditionRow && raceEditionChips) {
            raceEditionChips.innerHTML = '';
            if (group.editions.length > 1) {
                raceEditionRow.style.display = 'flex';
                group.editions.forEach(edition => {
                    const edKey = getEditionKey(edition);
                    const isActive = edKey === activeEditionKey;
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'variant-chip' + (isActive ? ' is-active' : '');
                    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');

                    const mainLabel = formatEditionSummary(edition, currentLang);
                    const subLabel = edition.note && edition.note !== '通常開催'
                        ? localizeEditionNote(edition.note, currentLang)
                        : (edition.source === 'uma' ? t('editionUma') : (edition.isPrimary ? t('editionStandard') : ''));

                    const subHtml = subLabel
                        ? `<span class="variant-chip-sub">${currentLang === 'en' ? ` (${escapeHtml(subLabel)})` : `（${escapeHtml(subLabel)}）`}</span>`
                        : '';
                    btn.innerHTML = escapeHtml(mainLabel) + subHtml;
                    btn.addEventListener('click', () => {
                        applyRaceEdition(edition);
                        renderRaceVariantPanel(group, state.textLine1, edition);
                    });
                    raceEditionChips.appendChild(btn);
                });
            } else {
                raceEditionRow.style.display = 'none';
            }
        }

        raceVariantPanel.style.display = 'block';
    }

    async function loadRaceList() {
        try {
            if (typeof Papa === 'undefined') return;
            const versionBadge = document.querySelector('.version-badge');
            const version = versionBadge ? versionBadge.textContent.trim().replace(/^v/, '') : '';
            const queryParam = version ? `?v=${version}` : '';

            const [umaData, jraData, narData, overseasData] = await Promise.all([
                fetchCsvRows(`data/race_list.csv${queryParam}`),
                fetchCsvRows(`data/race_list_jra.csv${queryParam}`),
                fetchCsvRows(`data/race_list_nar.csv${queryParam}`),
                fetchCsvRows(`data/race_list_overseas.csv${queryParam}`)
            ]);

            const groupMap = new Map();

            function getOrCreateGroup(raceId) {
                if (!groupMap.has(raceId)) {
                    groupMap.set(raceId, {
                        raceId: raceId,
                        hasUma: false,
                        umaName: '',
                        umaGrade: '',
                        extSource: '',
                        extGrade: '',
                        primarySource: '',
                        primaryGrade: '',
                        defaultName: '',
                        nameVariants: [],
                        editions: []
                    });
                }
                return groupMap.get(raceId);
            }

            function addNameVariant(group, variant) {
                const normName = normalizeText(variant.name);
                if (!normName) return;
                const existing = group.nameVariants.find(v => normalizeText(v.name) === normName);
                if (existing) {
                    if (variant.kana && !existing.kana.includes(variant.kana)) {
                        existing.kana = [existing.kana, variant.kana].filter(Boolean).join(' ');
                    }
                    return;
                }
                group.nameVariants.push(variant);
            }

            function addEdition(group, ed) {
                if (!ed.track && !ed.fieldType && !ed.distance) return;
                const existing = group.editions.find(cur => (
                    cur.track === ed.track &&
                    cur.fieldType === ed.fieldType &&
                    cur.distance === ed.distance &&
                    (isDirectionCompatible(ed.direction, cur.direction) || isDirectionCompatible(cur.direction, ed.direction))
                ));
                if (existing) {
                    if (ed.direction && (!existing.direction || ed.direction.length > existing.direction.length)) {
                        existing.direction = ed.direction;
                    }
                    if (!ed.isPrimary && ed.note && (!existing.note || existing.note === '通常開催')) {
                        existing.note = ed.note;
                    }
                    return;
                }
                group.editions.push(ed);
            }

            // Step A: Load Umamusume entries (preserving CSV order & multi-venue editions)
            umaData.forEach(row => {
                const name = row.race_name ? row.race_name.trim() : '';
                if (!name) return;
                const raceId = (row.race_id || `uma_${name}`).trim();
                const group = getOrCreateGroup(raceId);
                const kana = (row.race_name_kana || '').trim();
                const grade = (row.race_grade || '').trim();
                const track = (row.race_track || '').trim();
                const fieldType = (row.fleld_type || row.field_type || '').trim();
                const distance = (row.distance || '').trim();
                const direction = getDirectionLabel(row.direction || '');

                if (!group.hasUma) {
                    group.hasUma = true;
                    group.umaName = name;
                    group.umaGrade = grade;
                }
                addNameVariant(group, {
                    type: 'uma',
                    name: name,
                    kana: kana,
                    source: 'uma'
                });
                addEdition(group, {
                    track: track,
                    fieldType: fieldType,
                    direction: direction,
                    distance: distance,
                    isPrimary: true,
                    source: 'uma',
                    grade: grade,
                    note: ''
                });
            });

            // Step B: Load external JRA / NAR / Overseas entries into the same race_id groups
            function addExternalRow(row, source) {
                const name = row.race_name ? row.race_name.trim() : '';
                if (!name) return;
                const raceId = (row.race_id || `${source}_${name}`).trim();
                const group = getOrCreateGroup(raceId);
                const kana = (row.race_name_kana || '').trim();
                const officialNames = splitPipeValues(row.race_name_official || '');
                const officialKanas = splitPipeValues(row.race_name_official_kana || '');
                const enNames = splitPipeValues(row.race_name_en || '');
                const grade = (row.race_grade || '').trim();
                const track = (row.race_track || '').trim();
                const fieldType = (row.field_type || row.fleld_type || '').trim();
                const distance = (row.distance || '').trim();
                const direction = getDirectionLabel(row.direction || '');
                const isPrimary = String(row.is_primary).trim().toLowerCase() !== 'false';
                const note = row.note ? row.note.trim() : '';

                if (!group.extSource || isPrimary) {
                    if (!group.extSource || (isPrimary && !group.hasExtPrimary)) {
                        group.extSource = source;
                        group.extGrade = grade;
                        if (isPrimary) group.hasExtPrimary = true;
                    }
                }

                const nonAbbrevName = officialNames.find(o => isSimpleAbbreviation(name, o)) || name;
                const allSearchKana = [kana, ...officialKanas].filter(Boolean).join(' ');
                const hasExpandedInGroup = group.nameVariants.some(v => isSimpleAbbreviation(name, v.name));
                const hasExpandedInOfficial = officialNames.some(o => isSimpleAbbreviation(name, o));

                if (!hasExpandedInGroup && !hasExpandedInOfficial) {
                    addNameVariant(group, {
                        type: 'base',
                        name: name,
                        kana: allSearchKana,
                        source: source
                    });
                }

                officialNames.forEach((officialName, idx) => {
                    const vType = isSimpleAbbreviation(name, officialName) ? 'base' : 'official';
                    addNameVariant(group, {
                        type: vType,
                        name: officialName,
                        kana: officialKanas[idx] || kana,
                        source: source
                    });
                });

                const jpLabel = group.hasUma ? (group.umaName || nonAbbrevName) : nonAbbrevName;
                enNames.forEach(nameEn => {
                    addNameVariant(group, {
                        type: 'en',
                        name: nameEn,
                        kana: allSearchKana,
                        source: source,
                        jpLabel: jpLabel
                    });
                });

                addEdition(group, {
                    track: track,
                    fieldType: fieldType,
                    direction: direction,
                    distance: distance,
                    isPrimary: isPrimary,
                    source: source,
                    grade: grade,
                    note: (!isPrimary && note) ? note : (isPrimary ? '通常開催' : '')
                });
            }

            jraData.forEach(row => addExternalRow(row, 'jra'));
            narData.forEach(row => addExternalRow(row, 'nar'));
            overseasData.forEach(row => addExternalRow(row, 'overseas'));

            // Step C: Finalize group metadata and edition ordering
            allRaceGroups = [];
            const nameSet = new Set();

            groupMap.forEach(group => {
                if (group.nameVariants.length === 0) return;
                group.primarySource = group.hasUma ? 'uma' : group.extSource;
                group.primaryGrade = group.hasUma ? group.umaGrade : group.extGrade;
                group.defaultName = group.nameVariants[0].name;

                group.editions.sort((a, b) => {
                    const aRank = a.source === 'uma' ? 0 : (a.isPrimary ? 1 : 2);
                    const bRank = b.source === 'uma' ? 0 : (b.isPrimary ? 1 : 2);
                    return aRank - bRank;
                });

                group.nameVariants.forEach(v => {
                    const norm = normalizeText((v.name || '').trim());
                    if (norm) nameSet.add(norm);
                });

                allRaceGroups.push(group);
            });

            registeredRaceNameSet = nameSet;
            validateAllInputs();
            setupRaceNameSuggestion();

            if (!hasUserEditedLine1 && !activeRaceGroup) {
                const normDefault = normalizeText((state.textLine1 || '').trim());
                const initialGroup = allRaceGroups.find(g => g.nameVariants.some(v => normalizeText(v.name) === normDefault));
                if (initialGroup) {
                    const initialEdition = initialGroup.editions.find(ed => (
                        ed.track === state.detailCourse &&
                        ed.fieldType === state.detailFieldType &&
                        ed.distance === state.detailDist
                    )) || initialGroup.editions[0] || null;
                    renderRaceVariantPanel(initialGroup, state.textLine1, initialEdition);
                }
            }
        } catch (err) {
            console.warn('Could not load race lists:', err);
        }
    }

    function setupRaceNameSuggestion() {
        if (!textLine1Input || !raceSuggestionsBox || !clearRaceInputBtn) return;

        attachCustomScrollbar(raceSuggestionsBox, 'custom-scrollbar-track--suggestions');

        function getMatchingRaceGroups(keyword) {
            if (!keyword || allRaceGroups.length === 0) return [];
            const normalizedKw = normalizeText(keyword);
            const isEnMode = currentLang === 'en';

            function variantMatchTier(v) {
                const nameLower = v.name.toLowerCase();
                const normName = normalizeText(v.name);
                if (nameLower === keyword || (normalizedKw && normName === normalizedKw)) return 0;
                if (nameLower.startsWith(keyword) || (normalizedKw && normName.startsWith(normalizedKw))) return 1;
                if (nameLower.includes(keyword) || (normalizedKw && normName.includes(normalizedKw))) return 2;
                const kanaLower = (v.kana || '').toLowerCase();
                if (kanaLower.includes(keyword) || (normalizedKw && normalizeText(v.kana || '').includes(normalizedKw))) return 3;
                return 4;
            }

            function variantTypeRank(v) {
                if (isEnMode) {
                    if (v.type === 'en') return 0;
                    if (v.type === 'uma') return 1;
                    if (v.type === 'base') return 2;
                    return 3;
                }
                if (v.type === 'uma') return 0;
                if (v.type === 'base') return 1;
                if (v.type === 'official') return 2;
                return 3;
            }

            const matchedResults = [];

            allRaceGroups.forEach(group => {
                let bestVariant = null;
                let bestTier = 99;
                let bestRank = 99;
                let bestJpLiteralVariant = null;
                let bestJpLiteralTier = 99;
                let bestJpLiteralRank = 99;

                group.nameVariants.forEach(v => {
                    const tier = variantMatchTier(v);
                    if (tier > 3) return;
                    const rank = variantTypeRank(v);
                    if (tier < bestTier || (tier === bestTier && rank < bestRank)) {
                        bestTier = tier;
                        bestRank = rank;
                        bestVariant = v;
                    }
                    if (!isEnMode && v.type !== 'en' && tier <= 2) {
                        if (tier < bestJpLiteralTier || (tier === bestJpLiteralTier && rank < bestJpLiteralRank)) {
                            bestJpLiteralTier = tier;
                            bestJpLiteralRank = rank;
                            bestJpLiteralVariant = v;
                        }
                    }
                });

                if (!isEnMode) {
                    // Prefer Japanese notation whenever a Japanese name also literally matches (unless the English name is an exact match)
                    if (bestVariant && bestVariant.type === 'en' && bestTier > 0 && bestJpLiteralVariant) {
                        bestVariant = bestJpLiteralVariant;
                        bestTier = bestJpLiteralTier;
                    }
                }

                // Edition note match (e.g., "京都代替", "2024年", or localized "Alt. Kyoto")
                let matchedEdition = group.editions[0] || null;
                let editionNoteMatched = false;
                if (group.editions.length > 0) {
                    const noteHit = group.editions.find(ed => {
                        if (!ed.note || ed.note === '通常開催') return false;
                        if (ed.note.toLowerCase().includes(keyword) || (normalizedKw && normalizeText(ed.note).includes(normalizedKw))) {
                            return true;
                        }
                        if (isEnMode) {
                            const localizedNote = localizeEditionNote(ed.note, 'en').toLowerCase();
                            return localizedNote.includes(keyword);
                        }
                        return false;
                    });
                    if (noteHit) {
                        matchedEdition = noteHit;
                        editionNoteMatched = true;
                        if (bestTier > 3) {
                            bestTier = 3;
                            bestVariant = group.nameVariants[0];
                        }
                    }
                }

                if (!bestVariant) return;

                if (isEnMode) {
                    if (bestVariant.type !== 'en') {
                        const firstEnVariant = group.nameVariants.find(v => v.type === 'en');
                        if (firstEnVariant) {
                            bestVariant = firstEnVariant;
                        }
                    }
                } else {
                    // Hybrid Rule (Option 4): If query already matches Umamusume name itself, keep Umamusume name as headline
                    const defaultVar = group.nameVariants[0];
                    const defaultTier = variantMatchTier(defaultVar);
                    if (group.hasUma && defaultTier <= 2 && !editionNoteMatched) {
                        bestVariant = defaultVar;
                        bestTier = defaultTier;
                    }
                }

                matchedResults.push({
                    group,
                    matchedVariant: bestVariant,
                    matchedEdition,
                    bestTier,
                    hasEn: group.nameVariants.some(v => v.type === 'en')
                });
            });

            function sourceOrder(src) {
                if (src === 'uma') return 0;
                if (src === 'jra') return 1;
                if (src === 'nar') return 2;
                return 3;
            }

            // 優先順位: ENモードは英語表記あり優先 -> ウマ娘データ優先 -> 一致度 -> 出典順
            return matchedResults.sort((a, b) => {
                if (isEnMode) {
                    const aEn = a.hasEn ? 0 : 1;
                    const bEn = b.hasEn ? 0 : 1;
                    if (aEn !== bEn) return aEn - bEn;
                }

                const aUma = a.group.hasUma ? 0 : 1;
                const bUma = b.group.hasUma ? 0 : 1;
                if (aUma !== bUma) return aUma - bUma;

                if (a.bestTier !== b.bestTier) return a.bestTier - b.bestTier;

                return sourceOrder(a.group.primarySource) - sourceOrder(b.group.primarySource);
            });
        }

        function renderRaceSuggestions(val) {
            state.textLine1 = val;
            updateLine1CharCount();
            const keyword = val.toLowerCase().trim();
            raceSuggestionsBox.innerHTML = '';

            clearRaceInputBtn.style.display = keyword ? 'block' : 'none';

            if (!keyword || allRaceGroups.length === 0) {
                raceSuggestionsBox.style.display = 'none';
                raceSuggestionsBox._updateCustomScrollbar?.();
                validateAllInputs();
                return;
            }

            const matches = getMatchingRaceGroups(keyword).slice(0, 15);

            if (matches.length === 0) {
                raceSuggestionsBox.style.display = 'none';
                raceSuggestionsBox._updateCustomScrollbar?.();
                validateAllInputs();
                return;
            }

            raceSuggestionsBox.style.display = 'block';
            raceSuggestionsBox.scrollTop = 0;
            matches.forEach(entry => {
                const { group, matchedVariant, matchedEdition } = entry;
                const div = document.createElement('div');
                div.className = 'suggestion-item';

                const mappedGrade = mapCsvGradeToUiGrade(group.primaryGrade, group.primarySource);
                const gradeClass = getGradeBadgeClass(group.primaryGrade);
                const badgeHtml = mappedGrade ? `<span class="suggestion-grade-badge grade-${gradeClass}">${escapeHtml(mappedGrade)}</span>` : '';

                const suffixText = matchedVariant.type === 'en'
                    ? (currentLang === 'en'
                        ? ` (${matchedVariant.jpLabel || group.defaultName})`
                        : `（${matchedVariant.jpLabel || group.defaultName}）`)
                    : '';
                const dispName = matchedVariant.name + suffixText;
                const safeDispName = escapeHtml(dispName);
                const safeMainName = escapeHtml(matchedVariant.name);
                const suffixHtml = suffixText
                    ? `<span class="suggestion-race-suffix">${escapeHtml(suffixText)}</span>`
                    : '';

                const raceInfoText = matchedEdition ? formatEditionSummary(matchedEdition, currentLang) : '';
                const safeRaceInfo = escapeHtml(raceInfoText);

                const metaParts = [];
                if (matchedEdition && !matchedEdition.isPrimary && matchedEdition.note) {
                    metaParts.push(localizeEditionNote(matchedEdition.note, currentLang));
                }
                if (group.nameVariants.length > 1) {
                    metaParts.push(t('metaMoreNotations', group.nameVariants.length - 1));
                }
                if (group.editions.length > 1) {
                    metaParts.push(t('metaMoreEditions', group.editions.length - 1));
                }
                const metaText = metaParts.join(t('metaSeparator'));
                const safeMetaText = escapeHtml(metaText);

                const mobileInfoHtml = safeRaceInfo ? `<span class="suggestion-sub-value suggestion-info-mobile">${safeRaceInfo}</span>` : '';
                const mobileNoteHtml = safeMetaText ? `<span class="suggestion-sub-value suggestion-note-mobile">${safeMetaText}</span>` : '';

                const desktopInfoSpan = safeRaceInfo ? `<span class="suggestion-sub-value">${safeRaceInfo}</span>` : '';
                const desktopNoteSpan = safeMetaText ? `<span class="suggestion-sub-value suggestion-note-desktop">${safeMetaText}</span>` : '';
                const desktopInfoHtml = (desktopInfoSpan || desktopNoteSpan)
                    ? `<div class="suggestion-info-desktop">${desktopInfoSpan}${desktopNoteSpan}</div>`
                    : '';

                div.innerHTML = `
                    <div class="suggestion-item-inner">
                        <div class="suggestion-main-row">
                            ${badgeHtml}
                            <div class="suggestion-title-col">
                                <span class="suggestion-race-name" title="${safeDispName}">${safeMainName}${suffixHtml}</span>
                                ${mobileInfoHtml}
                                ${mobileNoteHtml}
                            </div>
                        </div>
                        ${desktopInfoHtml}
                    </div>
                `;

                div.addEventListener('pointerdown', (e) => {
                    e.preventDefault();
                });

                div.addEventListener('mousedown', (e) => {
                    e.preventDefault();
                });

                div.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    selectRaceGroup(group, matchedVariant, matchedEdition);
                });
                raceSuggestionsBox.appendChild(div);
            });

            if (raceSuggestionsBox._updateCustomScrollbar) {
                raceSuggestionsBox._updateCustomScrollbar();
                requestAnimationFrame(() => raceSuggestionsBox._updateCustomScrollbar?.());
            }

            validateAllInputs();
        }

        if (typeof window !== 'undefined') {
            window._rerenderRaceSuggestions = () => {
                renderRaceSuggestions(textLine1Input.value);
            };
        }

        textLine1Input.addEventListener('input', (e) => {
            hasUserEditedLine1 = true;
            if (activeRaceGroup) {
                const normVal = normalizeText(e.target.value.trim());
                const stillMatchesGroup = normVal && activeRaceGroup.nameVariants.some(v => normalizeText(v.name) === normVal);
                if (!stillMatchesGroup) {
                    hideRaceVariantPanel();
                }
            }
            renderRaceSuggestions(e.target.value);
        });

        textLine1Input.addEventListener('focus', () => {
            setPresetsDisabled(true);
            renderRaceSuggestions(textLine1Input.value);
        });

        textLine1Input.addEventListener('blur', () => {
            setPresetsDisabled(false);
        });

        textLine1Input.addEventListener('keydown', (e) => {
            if (e.isComposing) return;
            if (e.key === 'Enter') {
                e.preventDefault();
                const keyword = textLine1Input.value.toLowerCase().trim();
                const matches = getMatchingRaceGroups(keyword);
                if (matches.length === 1) {
                    const entry = matches[0];
                    selectRaceGroup(entry.group, entry.matchedVariant, entry.matchedEdition);
                } else {
                    raceSuggestionsBox.innerHTML = '';
                    raceSuggestionsBox.style.display = 'none';
                    raceSuggestionsBox._updateCustomScrollbar?.();
                }
                textLine1Input.blur();
            }
        });

        clearRaceInputBtn.addEventListener('click', () => {
            hasUserEditedLine1 = true;
            textLine1Input.value = '';
            state.textLine1 = '';
            updateLine1CharCount();
            clearRaceInputBtn.style.display = 'none';
            raceSuggestionsBox.innerHTML = '';
            raceSuggestionsBox.style.display = 'none';
            raceSuggestionsBox._updateCustomScrollbar?.();
            hideRaceVariantPanel();
            textLine1Input.focus();
            validateAllInputs();
        });

        if (closeVariantPanelBtn) {
            closeVariantPanelBtn.addEventListener('click', () => {
                hideRaceVariantPanel();
            });
        }

        document.addEventListener('click', (e) => {
            if (!textLine1Input.contains(e.target) && !raceSuggestionsBox.contains(e.target) && !clearRaceInputBtn.contains(e.target)) {
                raceSuggestionsBox.innerHTML = '';
                raceSuggestionsBox.style.display = 'none';
                raceSuggestionsBox._updateCustomScrollbar?.();
            }
        });

        if (textLine1Error) {
            textLine1Error.addEventListener('click', (e) => {
                const btn = e.target.closest('#changeToObstacleBtn');
                if (btn) {
                    e.preventDefault();
                    e.stopPropagation();
                    if (fieldTypeSelect) {
                        state.detailFieldType = '障害';
                        updateSelectMatching('fieldTypeSelect', 'fieldTypeInput', '障害', null, 'fieldTypeCharHint');
                        flashElement(fieldTypeSelect);
                        syncLine2FromDetails();
                    }
                }
            });
        }
    }

    function selectRaceGroup(group, selectedVariant, selectedEdition) {
        hasUserEditedLine1 = true;
        const chosenName = selectedVariant ? selectedVariant.name : group.defaultName;
        textLine1Input.value = chosenName;
        state.textLine1 = chosenName;
        updateLine1CharCount();
        raceSuggestionsBox.innerHTML = '';
        raceSuggestionsBox.style.display = 'none';
        raceSuggestionsBox._updateCustomScrollbar?.();
        clearRaceInputBtn.style.display = 'block';

        if (selectedEdition) {
            applyRaceEdition(selectedEdition);
        } else {
            validateAllInputs();
        }

        renderRaceVariantPanel(group, chosenName, selectedEdition);
        textLine1Input.blur();
    }

    // --- Render Race Title Text to Offscreen Cache ---
    function renderTextToCache() {
        textCacheCtx.clearRect(0, 0, textCacheCanvas.width, textCacheCanvas.height);

        const hasLine1 = Boolean(state.textLine1 && state.textLine1.trim().length > 0);
        const hasLine2 = Boolean(state.textLine2 && state.textLine2.trim().length > 0);
        const layoutHasLine2 = hasLine2 || Boolean(state._gifHasLine2);

        if (!hasLine1 && !hasLine2 && !layoutHasLine2) return;

        const fontStack = "'Noto Sans JP', -apple-system, sans-serif";
        const line1FontSize = state.textSizeLine1; // Line 1 font size (default 188px)
        const line2FontSize = state.textSizeLine2; // Line 2 font size (default 40px)

        const fontLine1 = `900 ${line1FontSize}px ${fontStack}`;
        const fontLine2 = `700 ${line2FontSize}px ${fontStack}`;

        const centerX = textCacheCanvas.width / 2;
        const centerY = textCacheCanvas.height / 2;
        const maxAllowedWidth = textCacheCanvas.width * 0.88;

        textCacheCtx.save();
        textCacheCtx.translate(centerX, centerY);

        // Base Y offset for vertical center alignment (matches default posY=50%)
        const baseOffsetY = textCacheCanvas.height * 0.03;

        let line1Y = baseOffsetY;
        let line2Y = baseOffsetY;

        if (hasLine1 && layoutHasLine2) {
            // 日本語文字の実文字インク高さ係数（約75%）
            const VISUAL_HEIGHT_RATIO = 0.75;
            const line1VisualH = line1FontSize * VISUAL_HEIGHT_RATIO;
            const line2VisualH = line2FontSize * VISUAL_HEIGHT_RATIO;

            // 文字間の固定余白（34.5px）
            const visualGap = 34.5;

            // 1行目にベースラインより下に伸びる文字（g, j, p, q, y, Q 等）が含まれる場合は2行目を下にオフセット
            const rawLine1ForCheck = state._gifOrigLine1 !== undefined ? state._gifOrigLine1 : (state.textLine1 || '');
            const hasDescender = /[gjpqyQ,;()[\]{}gｊｐｑｙＱ]/.test(rawLine1ForCheck);
            const descenderOffset = hasDescender ? Math.round(line1FontSize * 0.14) : 0;

            // テキストブロック全体の視覚的高さ
            const totalVisualHeight = line1VisualH + visualGap + line2VisualH;

            // 各行の中心Y座標（文字の視覚的中心をベースに上下中央揃え配置）
            line1Y = -totalVisualHeight / 2 + line1VisualH / 2 + baseOffsetY;
            line2Y = totalVisualHeight / 2 - line2VisualH / 2 + baseOffsetY + descenderOffset;
        }

        // 1. Line 1: Race Name (長体 base scaleX = 0.85 with bracket margin kerning)
        if (state.textLine1) {
            const line1Text = state.textLine1;
            const textLen = line1Text.length;
            const isThreeChars = (textLen === 3);

            textCacheCtx.font = fontLine1;

            let charInfos = [];
            let totalRawWidth = 0;
            const extraCharSpacing = isThreeChars ? line1FontSize * 0.15 : 0;

            for (let i = 0; i < textLen; i++) {
                const ch = line1Text[i];
                const fullW = textCacheCtx.measureText(ch).width;
                let effW = fullW;
                let drawOffsetX = 0;

                if (OPENING_BRACKETS.has(ch)) {
                    effW = fullW * 0.5;
                    drawOffsetX = -fullW * 0.25;
                } else if (CLOSING_BRACKETS.has(ch)) {
                    effW = fullW * 0.5;
                    drawOffsetX = fullW * 0.25;
                }

                charInfos.push({ ch, fullW, effW, drawOffsetX });
                totalRawWidth += effW;
            }

            if (isThreeChars) {
                totalRawWidth += extraCharSpacing * 2;
            }

            let baseScaleX1 = 0.85;
            const widthAtBaseScale = totalRawWidth * baseScaleX1;

            let line1ScaleX = baseScaleX1;
            if (widthAtBaseScale > maxAllowedWidth) {
                line1ScaleX = baseScaleX1 * (maxAllowedWidth / widthAtBaseScale);
            }

            textCacheCtx.save();
            textCacheCtx.translate(0, line1Y);
            textCacheCtx.scale(line1ScaleX, 1.0);
            textCacheCtx.fillStyle = '#000000';
            textCacheCtx.textAlign = 'center';
            textCacheCtx.textBaseline = 'middle';

            let curX = -totalRawWidth / 2;
            for (let i = 0; i < textLen; i++) {
                const info = charInfos[i];
                const charCenterX = curX + info.effW / 2 + info.drawOffsetX;
                textCacheCtx.fillText(info.ch, charCenterX, 0);
                curX += info.effW + (isThreeChars ? extraCharSpacing : 0);
            }
            textCacheCtx.restore();
        }

        // 2. Line 2: Race Details
        if (state.textLine2) {
            const line2Text = state.textLine2;
            textCacheCtx.font = fontLine2;
            if ('letterSpacing' in textCacheCtx) {
                textCacheCtx.letterSpacing = '1.25px'; // 2行目の文字間隔
            }

            const rawLine2Width = textCacheCtx.measureText(line2Text).width;
            let line2ScaleX = 1.0;
            if (rawLine2Width > maxAllowedWidth) {
                line2ScaleX = maxAllowedWidth / rawLine2Width;
            }

            textCacheCtx.save();
            textCacheCtx.translate(0, line2Y);
            textCacheCtx.scale(line2ScaleX, 1.0);
            textCacheCtx.fillStyle = '#000000';
            textCacheCtx.textAlign = 'center';
            textCacheCtx.textBaseline = 'middle';
            textCacheCtx.fillText(line2Text, 0, 0);
            textCacheCtx.restore();
        }

        textCacheCtx.restore();
    }

    // Clamp Image Position
    function clampImagePosition() {
        if (!state.bgImage || state.imgScale < 100) return;

        const rotDeg = state.imgRotation || 0;
        const isSwapped = (rotDeg === 90 || rotDeg === 270);

        const effImgW = isSwapped ? state.bgImage.height : state.bgImage.width;
        const effImgH = isSwapped ? state.bgImage.width : state.bgImage.height;

        const imgRatio = effImgW / effImgH;
        const targetW = canvas.width;
        const targetH = state.showLetterbox ? (canvas.height * (1 - 0.24)) : canvas.height;
        const targetRatio = targetW / targetH;
        let renderW, renderH;

        if (imgRatio > targetRatio) {
            renderH = targetH;
            renderW = targetH * imgRatio;
        } else {
            renderW = targetW;
            renderH = targetW / imgRatio;
        }

        const scaleRatio = state.imgScale / 100;
        const finalW = renderW * scaleRatio;
        const finalH = renderH * scaleRatio;

        const maxOffsetX = Math.max(0, (finalW - targetW) / 2);
        const maxOffsetY = Math.max(0, (finalH - targetH) / 2);

        const maxImgX = (maxOffsetX / canvas.width) * 100;
        const maxImgY = (maxOffsetY / canvas.height) * 100;

        state.imgX = Math.max(-maxImgX, Math.min(maxImgX, state.imgX));
        state.imgY = Math.max(-maxImgY, Math.min(maxImgY, state.imgY));
    }

    // Render Canvas
    function renderCanvas() {
        clampImagePosition();

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 1. Draw Background Image or Default Light Gray
        if (state.bgImage) {
            // 明るさ調整がONの場合は下地を白色(#ffffff)で塗りつぶす
            if (state.showBrighten) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            const rotDeg = state.imgRotation || 0;
            const isSwapped = (rotDeg === 90 || rotDeg === 270);

            const effImgW = isSwapped ? state.bgImage.height : state.bgImage.width;
            const effImgH = isSwapped ? state.bgImage.width : state.bgImage.height;

            const imgRatio = effImgW / effImgH;
            const targetW = canvas.width;
            const targetH = state.showLetterbox ? (canvas.height * (1 - 0.24)) : canvas.height;
            const targetRatio = targetW / targetH;
            let renderW, renderH, baseRenderX, baseRenderY;

            if (imgRatio > targetRatio) {
                renderH = targetH;
                renderW = targetH * imgRatio;
                baseRenderX = (canvas.width - renderW) / 2;
                baseRenderY = (canvas.height - renderH) / 2;
            } else {
                renderW = targetW;
                renderH = targetW / imgRatio;
                baseRenderX = (canvas.width - renderW) / 2;
                baseRenderY = (canvas.height - renderH) / 2;
            }

            const scaleRatio = state.imgScale / 100;
            const finalW = renderW * scaleRatio;
            const finalH = renderH * scaleRatio;
            const offsetX = (state.imgX * canvas.width) / 100;
            const offsetY = (state.imgY * canvas.height) / 100;

            const finalCenterX = baseRenderX + renderW / 2 + offsetX;
            const finalCenterY = baseRenderY + renderH / 2 + offsetY;

            ctx.save();
            ctx.translate(finalCenterX, finalCenterY);
            ctx.rotate((rotDeg * Math.PI) / 180);

            if (state.showBrighten) {
                // 白下地の上で不透明度をコントロールして明るく見せる (100%->1.0, 130%->~0.77, 200%->0.5)
                const alpha = Math.max(0.1, Math.min(1.0, 100 / state.imgBrightness));
                ctx.globalAlpha = alpha;
            }

            const drawW = isSwapped ? finalH : finalW;
            const drawH = isSwapped ? finalW : finalH;
            ctx.drawImage(state.bgImage, -drawW / 2, -drawH / 2, drawW, drawH);
            ctx.restore();
        } else {
            ctx.fillStyle = '#e8eaed';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        // 2. Optional CinemaScope Letterbox (上下黒帯)
        if (state.showLetterbox) {
            const barHeight = canvas.height * 0.12;
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, canvas.width, barHeight);
            ctx.fillRect(0, canvas.height - barHeight, canvas.width, barHeight);
        }

        // Skip text rendering if NG word detected
        if (isNgWordDetected) {
            return;
        }

        // 3. Draw Cached Text Layer
        if (isTextCacheDirty) {
            renderTextToCache();
            isTextCacheDirty = false;
        }

        const centerX = (canvas.width * state.posX) / 100;
        const centerY = (canvas.height * state.posY) / 100;

        ctx.drawImage(textCacheCanvas, centerX - textCacheCanvas.width / 2, centerY - textCacheCanvas.height / 2);
    }

    // Interactive Drag & Drop on Canvas
    function getCanvasCoords(e) {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    }

    canvas.addEventListener('mousedown', (e) => {
        if (state.isCanvasLocked) return;
        state.isDragging = true;
        state.dragStart = getCanvasCoords(e);
    });

    canvas.addEventListener('touchstart', (e) => {
        if (state.isCanvasLocked) return;
        state.isDragging = true;
        state.dragStart = getCanvasCoords(e);
    }, { passive: true });

    window.addEventListener('mousemove', (e) => {
        if (!state.isDragging) return;
        const coords = getCanvasCoords(e);
        const dx = coords.x - state.dragStart.x;
        const dy = coords.y - state.dragStart.y;
        state.dragStart = coords;

        if (state.dragTarget === 'image') {
            state.imgX = Math.max(-100, Math.min(100, state.imgX + (dx / canvas.width) * 100));
            state.imgY = Math.max(-100, Math.min(100, state.imgY + (dy / canvas.height) * 100));
        } else {
            state.posX = Math.max(5, Math.min(95, state.posX + (dx / canvas.width) * 100));
            state.posY = Math.max(5, Math.min(95, state.posY + (dy / canvas.height) * 100));

            posXInput.value = Math.round(state.posX);
            posXVal.textContent = `${Math.round(state.posX)}%`;
            posYInput.value = Math.round(state.posY);
            posYVal.textContent = `${Math.round(state.posY)}%`;
        }

        renderCanvas();
    });

    window.addEventListener('touchmove', (e) => {
        if (!state.isDragging) return;
        const coords = getCanvasCoords(e);
        const dx = coords.x - state.dragStart.x;
        const dy = coords.y - state.dragStart.y;
        state.dragStart = coords;

        if (state.dragTarget === 'image') {
            state.imgX = Math.max(-100, Math.min(100, state.imgX + (dx / canvas.width) * 100));
            state.imgY = Math.max(-100, Math.min(100, state.imgY + (dy / canvas.height) * 100));
        } else {
            state.posX = Math.max(5, Math.min(95, state.posX + (dx / canvas.width) * 100));
            state.posY = Math.max(5, Math.min(95, state.posY + (dy / canvas.height) * 100));

            posXInput.value = Math.round(state.posX);
            posXVal.textContent = `${Math.round(state.posX)}%`;
            posYInput.value = Math.round(state.posY);
            posYVal.textContent = `${Math.round(state.posY)}%`;
        }

        renderCanvas();
    }, { passive: true });

    window.addEventListener('mouseup', () => { state.isDragging = false; });
    window.addEventListener('touchend', () => { state.isDragging = false; });

    // File Upload Handlers
    function handleFile(file) {
        if (!file) return;

        const isHeic = file.name && (file.name.toLowerCase().endsWith('.heic') ||
            file.name.toLowerCase().endsWith('.heif')) ||
            file.type === 'image/heic' ||
            file.type === 'image/heif';

        if (!isHeic && file.type && !file.type.startsWith('image/')) {
            showToast(t('toastSelectImage'));
            return;
        }

        const objectUrl = URL.createObjectURL(file);
        const img = new Image();

        function scrollToRaceName() {
            if (textLine1Input) {
                const formGroup = textLine1Input.closest('.form-group') || textLine1Input;
                const offset = 24;
                const elementPosition = formGroup.getBoundingClientRect().top + window.pageYOffset;
                const offsetPosition = Math.max(0, elementPosition - offset);

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        }

        img.onload = () => {
            state.bgImage = img;
            state.imgRotation = 0;
            state.imgX = 0;
            state.imgY = 0;
            state.imgScale = 100;
            if (imgScaleInput) {
                imgScaleInput.value = 100;
                imgScaleVal.textContent = '100%';
            }
            renderCanvasSafe(50);
            showToast(t('toastImageLoaded'));
            scrollToRaceName();
        };

        img.onerror = async () => {
            URL.revokeObjectURL(objectUrl);

            if (isHeic) {
                showToast(t('toastConvertingHeic'), 4000);
                try {
                    const converter = (typeof HeicTo !== 'undefined') ? HeicTo :
                        (typeof heicTo !== 'undefined') ? heicTo :
                            (window.HeicTo || window.heicTo || null);
                    if (!converter) {
                        showToast(t('toastHeicUnsupported'));
                        return;
                    }

                    const convertedBlob = await converter({
                        blob: file,
                        type: 'image/jpeg',
                        quality: 0.90
                    });

                    const targetBlob = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
                    readBlobAndRender(targetBlob);
                } catch (err) {
                    console.error('HEIC conversion error:', err);
                    showToast(t('toastHeicUnsupportedTry'), 4000);
                }
            } else {
                showToast(t('toastImageLoadFailed'));
            }
        };

        img.src = objectUrl;
    }

    function readBlobAndRender(blob) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                state.bgImage = img;
                state.imgRotation = 0;
                state.imgX = 0;
                state.imgY = 0;
                state.imgScale = 100;
                if (imgScaleInput) {
                    imgScaleInput.value = 100;
                    imgScaleVal.textContent = '100%';
                }
                renderCanvasSafe(50);
                showToast(t('toastImageLoaded'));
                if (typeof scrollToRaceName === 'function') {
                    scrollToRaceName();
                } else if (textLine1Input) {
                    const formGroup = textLine1Input.closest('.form-group') || textLine1Input;
                    const offset = 24;
                    const elementPosition = formGroup.getBoundingClientRect().top + window.pageYOffset;
                    window.scrollTo({ top: Math.max(0, elementPosition - offset), behavior: 'smooth' });
                }
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(blob);
    }

    dropzone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
    });

    dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('dragover');
    });

    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    if (pasteImgBtn) {
        pasteImgBtn.addEventListener('click', async () => {
            try {
                if (!navigator.clipboard || !navigator.clipboard.read) {
                    showToast(t('toastClipboardReadUnsupported'));
                    return;
                }
                const clipboardItems = await navigator.clipboard.read();
                let imageFound = false;

                for (const item of clipboardItems) {
                    const imageType = item.types.find(type => type.startsWith('image/'));
                    if (imageType) {
                        const blob = await item.getType(imageType);
                        handleFile(blob);
                        imageFound = true;
                        break;
                    }
                }

                if (!imageFound) {
                    showToast(t('toastClipboardNoImage'));
                }
            } catch (err) {
                console.error(err);
                showToast(t('toastClipboardReadFailed'));
            }
        });
    }

    if (rotateImgLeftBtn) {
        rotateImgLeftBtn.addEventListener('click', () => {
            if (!state.bgImage) {
                showToast(t('toastNoImageToRotate'));
                return;
            }
            state.imgRotation = (state.imgRotation + 270) % 360;
            renderCanvas();
            showToast(t('toastImageRotated', state.imgRotation));
        });
    }

    if (rotateImgRightBtn) {
        rotateImgRightBtn.addEventListener('click', () => {
            if (!state.bgImage) {
                showToast(t('toastNoImageToRotate'));
                return;
            }
            state.imgRotation = (state.imgRotation + 90) % 360;
            renderCanvas();
            showToast(t('toastImageRotated', state.imgRotation));
        });
    }

    if (resetImgBtn) {
        resetImgBtn.addEventListener('click', () => {
            state.bgImage = null;
            state.imgRotation = 0;
            state.imgX = 0;
            state.imgY = 0;
            state.imgScale = 100;
            fileInput.value = '';
            if (imgScaleInput) {
                imgScaleInput.value = 100;
                imgScaleVal.textContent = '100%';
            }
            renderCanvasSafe(50);
            showToast(t('toastImageReset'));
        });
    }

    window.addEventListener('paste', (e) => {
        const items = (e.clipboardData || e.originalEvent.clipboardData).items;
        for (let item of items) {
            if (item.kind === 'file' && item.type.startsWith('image/')) {
                const blob = item.getAsFile();
                handleFile(blob);
                break;
            }
        }
    });

    if (redrawBtn) {
        redrawBtn.addEventListener('click', () => {
            renderCanvasSafe(0);
            showToast(t('toastCanvasRedrawn'));
        });
    }

    // Quick Race Presets
    const RACE_PRESETS = {
        '東京優駿': { course: '東京', fieldType: '芝', direction: '左', dist: '2400m' },
        '皐月賞': { course: '中山', fieldType: '芝', direction: '右内', dist: '2000m' },
        'ジャパンカップ': { course: '東京', fieldType: '芝', direction: '左', dist: '2400m' },
        'ホープフルステークス': { course: '中山', fieldType: '芝', direction: '右内', dist: '2000m' },
        '弥生賞': { course: '中山', fieldType: '芝', direction: '右内', dist: '2000m' },
        '有馬記念': { course: '中山', fieldType: '芝', direction: '右内', dist: '2500m' },
        '宝塚記念': { course: '阪神', fieldType: '芝', direction: '右内', dist: '2200m' },
        '天皇賞（秋）': { course: '東京', fieldType: '芝', direction: '左', dist: '2000m' },
        '桜花賞': { course: '阪神', fieldType: '芝', direction: '右外', dist: '1600m' },
        'オークス': { course: '東京', fieldType: '芝', direction: '左', dist: '2400m' },
        '菊花賞': { course: '京都', fieldType: '芝', direction: '右外', dist: '3000m' },
        'マイルチャンピオンシップ': { course: '京都', fieldType: '芝', direction: '右外', dist: '1600m' },
        '中山大障害': { course: '中山', fieldType: '障害', direction: '右', dist: '4100m' }
    };

    presetChips.forEach(chip => {
        chip.addEventListener('click', (e) => {
            if (presetsWrapper && presetsWrapper.classList.contains('disabled')) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }
            if (document.activeElement === textLine1Input) {
                e.preventDefault();
                e.stopPropagation();
                return;
            }
            const rawPreset = chip.getAttribute('data-preset') || '';
            const presetEn = chip.getAttribute('data-preset-en') || '';
            const raceName = (currentLang === 'en' && presetEn) ? presetEn : rawPreset;
            hasUserEditedLine1 = true;
            textLine1Input.value = raceName;
            state.textLine1 = raceName;
            updateLine1CharCount();
            if (clearRaceInputBtn) clearRaceInputBtn.style.display = 'block';

            const presetData = RACE_PRESETS[rawPreset] || RACE_PRESETS[raceName];
            if (presetData) {
                if (presetData.course) {
                    checkRestoreFromObihiro(presetData.course, false);
                }
                state.detailCourse = presetData.course;
                updateSelectMatching('courseSelect', 'courseInput', presetData.course, null, 'courseCharHint');
                flashElement(document.getElementById('courseSelect'));

                state.detailFieldType = presetData.fieldType;
                updateSelectMatching('fieldTypeSelect', 'fieldTypeInput', presetData.fieldType, null, 'fieldTypeCharHint');
                flashElement(document.getElementById('fieldTypeSelect'));

                state.detailDirection = presetData.direction;
                updateSelectMatching('directionSelect', null, presetData.direction);
                flashElement(document.getElementById('directionSelect'));

                state.detailDist = presetData.dist;
                updateSelectMatching('distSelect', 'distInput', presetData.dist, 'distCustomWrapper');
                flashElement(document.getElementById('distSelect'));

                syncLine2FromDetails();

                const normRawPreset = normalizeText(rawPreset);
                const normRaceName = normalizeText(raceName);
                const matchedGroup = allRaceGroups.find(g => g.nameVariants.some(v => {
                    const nv = normalizeText(v.name);
                    return nv === normRawPreset || nv === normRaceName;
                }));
                if (matchedGroup) {
                    const matchedEd = matchedGroup.editions.find(ed => (
                        ed.track === presetData.course &&
                        ed.fieldType === presetData.fieldType &&
                        ed.distance === presetData.dist
                    )) || matchedGroup.editions[0] || null;
                    renderRaceVariantPanel(matchedGroup, raceName, matchedEd);
                } else {
                    hideRaceVariantPanel();
                }
            } else {
                hideRaceVariantPanel();
                validateAllInputs();
            }
        });
    });

    if (canvasLockCheckbox) {
        canvasLockCheckbox.addEventListener('change', (e) => {
            state.isCanvasLocked = e.target.checked;
            if (state.isCanvasLocked) {
                if (canvasCard) canvasCard.classList.add('canvas-locked');
                if (canvasLockToggle) canvasLockToggle.classList.add('is-locked');
                showToast(t('toastCanvasLocked'));
            } else {
                if (canvasCard) canvasCard.classList.remove('canvas-locked');
                if (canvasLockToggle) canvasLockToggle.classList.remove('is-locked');
                showToast(t('toastCanvasUnlocked'));
            }
        });
    }

    if (textSizeLine1Input) {
        textSizeLine1Input.addEventListener('input', (e) => {
            state.textSizeLine1 = parseInt(e.target.value, 10);
            textSizeLine1Val.textContent = state.textSizeLine1;
            markTextCacheDirty();
            renderCanvas();
        });
    }

    if (textSizeLine2Input) {
        textSizeLine2Input.addEventListener('input', (e) => {
            state.textSizeLine2 = parseInt(e.target.value, 10);
            textSizeLine2Val.textContent = state.textSizeLine2;
            markTextCacheDirty();
            renderCanvas();
        });
    }

    posYInput.addEventListener('input', (e) => {
        state.posY = parseInt(e.target.value, 10);
        posYVal.textContent = `${state.posY}%`;
        renderCanvas();
    });

    posXInput.addEventListener('input', (e) => {
        state.posX = parseInt(e.target.value, 10);
        posXVal.textContent = `${state.posX}%`;
        renderCanvas();
    });

    if (imgScaleInput) {
        imgScaleInput.addEventListener('input', (e) => {
            state.imgScale = parseInt(e.target.value, 10);
            imgScaleVal.textContent = `${state.imgScale}%`;
            renderCanvas();
        });
    }

    const letterboxToggle = document.getElementById('letterboxToggle');

    if (letterboxCheckbox) {
        letterboxCheckbox.addEventListener('change', (e) => {
            state.showLetterbox = e.target.checked;
            if (letterboxToggle) letterboxToggle.classList.toggle('is-active', state.showLetterbox);
            renderCanvas();
        });
    }

    if (brightenCheckbox) {
        brightenCheckbox.addEventListener('change', (e) => {
            state.showBrighten = e.target.checked;
            if (brightenToggle) brightenToggle.classList.toggle('is-active', state.showBrighten);
            renderCanvas();
        });
    }

    if (imgBrightnessInput) {
        imgBrightnessInput.addEventListener('input', (e) => {
            state.imgBrightness = parseInt(e.target.value, 10);
            if (imgBrightnessVal) imgBrightnessVal.textContent = `${state.imgBrightness}%`;

            // スライダー操作時は自動的に「明るさ調整」をONにする
            if (!state.showBrighten) {
                state.showBrighten = true;
                if (brightenCheckbox) brightenCheckbox.checked = true;
                if (brightenToggle) brightenToggle.classList.add('is-active');
            }

            renderCanvas();
        });
    }

    dragTargetRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.checked) {
                state.dragTarget = e.target.value;
            }
        });
    });

    resetBtn.addEventListener('click', () => {
        state.textSizeLine1 = 188;
        state.textSizeLine2 = 40;
        state.posX = 50;
        state.posY = 50;
        state.imgX = 0;
        state.imgY = 0;
        state.imgScale = 100;
        state.imgRotation = 0;
        state.showLetterbox = true;
        state.showBrighten = false;
        state.imgBrightness = 130;
        state.dragTarget = 'image';
        state.isCanvasLocked = false;
        Object.keys(state.detailEnabled).forEach(key => {
            state.detailEnabled[key] = true;
        });
        Object.entries(enableCheckboxes).forEach(([key, cb]) => {
            if (cb) cb.checked = true;
            if (detailBoxes[key]) detailBoxes[key].classList.remove('is-disabled');
        });
        syncLine2FromDetails();

        if (letterboxCheckbox) letterboxCheckbox.checked = true;
        if (letterboxToggle) letterboxToggle.classList.add('is-active');
        if (brightenCheckbox) brightenCheckbox.checked = false;
        if (brightenToggle) brightenToggle.classList.remove('is-active');
        if (canvasLockCheckbox) canvasLockCheckbox.checked = false;
        if (canvasCard) canvasCard.classList.remove('canvas-locked');
        if (canvasLockToggle) canvasLockToggle.classList.remove('is-locked');

        dragTargetRadios.forEach(radio => {
            radio.checked = (radio.value === 'image');
        });

        if (textSizeLine1Input) {
            textSizeLine1Input.value = 188;
            textSizeLine1Val.textContent = '188';
        }
        if (textSizeLine2Input) {
            textSizeLine2Input.value = 40;
            textSizeLine2Val.textContent = '40';
        }
        posXInput.value = 50;
        posXVal.textContent = '50%';
        posYInput.value = 50;
        posYVal.textContent = '50%';
        if (imgScaleInput) {
            imgScaleInput.value = 100;
            imgScaleVal.textContent = '100%';
        }
        if (imgBrightnessInput) {
            imgBrightnessInput.value = 130;
            if (imgBrightnessVal) imgBrightnessVal.textContent = '130%';
        }

        validateAllInputs();
        showToast(t('toastSettingsReset'));
    });

    // GIF Seekbar Animation Helper (3.5s loop)
    let gifAnimFrameId = null;
    let gifStartTime = null;

    function startGifSeekbarAnimation() {
        stopGifSeekbarAnimation();
        gifStartTime = performance.now();

        function update() {
            const now = performance.now();
            const elapsed = (now - gifStartTime) % 3500;
            const ratio = elapsed / 3500;

            if (gifSeekbarFill) {
                gifSeekbarFill.style.width = `${(ratio * 100).toFixed(1)}%`;
            }
            if (gifCurrentTime) {
                gifCurrentTime.textContent = `${(elapsed / 1000).toFixed(1)}s`;
            }

            gifAnimFrameId = requestAnimationFrame(update);
        }

        gifAnimFrameId = requestAnimationFrame(update);
    }

    function stopGifSeekbarAnimation() {
        if (gifAnimFrameId) {
            cancelAnimationFrame(gifAnimFrameId);
            gifAnimFrameId = null;
        }
    }

    // Helper: hide all modal steps and show the target one
    function showModalStep(stepEl) {
        if (stepEl !== shareStepGif) {
            stopGifSeekbarAnimation();
        }
        [shareStep1, shareStepGif].forEach(el => {
            if (el) el.style.display = 'none';
        });
        if (stepEl) stepEl.style.display = 'flex';
    }

    function closeShareModal() {
        stopGifSeekbarAnimation();
        shareModal.classList.remove('open');
    }

    // Generate Button & Modal Logic
    if (generateBtn) {
        generateBtn.addEventListener('click', () => {
            if (isNgWordDetected) {
                showToast(t('errGeneric'));
                return;
            }

            renderCanvas();
            const dataUrl = canvas.toDataURL('image/png');
            shareImagePreview.src = dataUrl;

            const tweetText = encodeURIComponent(t('tweetStatic', state.textLine1));
            const tweetUrl = `https://twitter.com/intent/tweet?text=${tweetText}`;
            twitterShareBtn.href = tweetUrl;

            showModalStep(shareStep1);
            shareModal.classList.add('open');
        });
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeShareModal);
    }
    if (closeModalHeaderBtn) {
        closeModalHeaderBtn.addEventListener('click', closeShareModal);
    }

    shareModal.addEventListener('click', (e) => {
        if (e.target === shareModal) {
            closeShareModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && shareModal && shareModal.classList.contains('open')) {
            closeShareModal();
        }
    });

    if (downloadModalBtn) {
        downloadModalBtn.addEventListener('click', () => {
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            const safeName = state.textLine1 ? state.textLine1.replace(/[\\/:*?"<>|]/g, '_') : 'race_title';
            link.download = `uma_race_${safeName}.png`;
            link.href = dataUrl;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showToast(t('toastImageDownloaded'));
        });
    }

    if (copyImageBtn) {
        copyImageBtn.addEventListener('click', async () => {
            try {
                canvas.toBlob(async (blob) => {
                    if (!blob) {
                        showToast(t('toastImageCopyFailed'));
                        return;
                    }
                    try {
                        const item = new ClipboardItem({ 'image/png': blob });
                        await navigator.clipboard.write([item]);
                        showToast(t('toastImageCopied'));
                    } catch (err) {
                        console.error('Clipboard write error:', err);
                        showToast(t('toastClipboardCopyUnsupported'));
                    }
                }, 'image/png');
            } catch (err) {
                console.error(err);
                showToast(t('toastClipboardCopyUnsupported'));
            }
        });
    }

    // GIF Animation Generation
    async function generateGif() {
        if (isNgWordDetected) {
            showToast(t('errGeneric'));
            return;
        }
        if (!state.textLine1) {
            showToast(t('toastEnterRaceName'));
            return;
        }
        if (typeof GIF === 'undefined') {
            showToast(t('toastGifLibLoadFailed'));
            return;
        }

        // Revoke any previous GIF blob URL
        if (currentGifBlobUrl) {
            URL.revokeObjectURL(currentGifBlobUrl);
            currentGifBlobUrl = null;
        }
        if (gifPreview) gifPreview.src = '';

        // Open modal immediately in loading state
        if (gifModalTitle) gifModalTitle.textContent = t('modalGifGeneratingTitle');
        if (gifLoadingState) gifLoadingState.style.display = 'flex';
        if (gifResultState) gifResultState.style.display = 'none';
        if (gifTwitterShareBtn) gifTwitterShareBtn.style.display = 'none';
        if (downloadGifBtn) downloadGifBtn.style.display = 'none';
        showModalStep(shareStepGif);
        shareModal.classList.add('open');

        generateGifBtn.disabled = true;

        try {
            // Fetch gif.js worker and create a Blob URL to bypass cross-origin Web Worker restrictions
            let workerUrl;
            try {
                const resp = await fetch('https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.worker.js');
                if (!resp.ok) throw new Error('network error');
                const workerText = await resp.text();
                const blob = new Blob([workerText], { type: 'application/javascript' });
                workerUrl = URL.createObjectURL(blob);
            } catch (e) {
                throw new Error(t('toastGifWorkerLoadFailed'));
            }

            const origLine1 = state.textLine1;
            const origLine2 = state.textLine2;

            // Frame configuration: blank(1s) -> line1(0.5s) -> line1+line2(2s)
            const frameConfigs = [
                { showLine1: false, showLine2: false, delay: 1000 },
                { showLine1: true, showLine2: false, delay: 500 },
                { showLine1: true, showLine2: true, delay: 2000 },
            ];

            // Render each frame onto a same-size offscreen canvas (100% canvas resolution)
            const frameCanvases = [];
            for (const cfg of frameConfigs) {
                state.textLine1 = cfg.showLine1 ? origLine1 : '';
                state.textLine2 = cfg.showLine2 ? origLine2 : '';
                state._gifHasLine2 = Boolean(origLine2 && origLine2.trim().length > 0);
                state._gifOrigLine1 = origLine1;
                isTextCacheDirty = true;
                renderCanvas();

                const fc = document.createElement('canvas');
                fc.width = CANVAS_WIDTH;
                fc.height = CANVAS_HEIGHT;
                fc.getContext('2d').drawImage(canvas, 0, 0);
                frameCanvases.push({ canvas: fc, delay: cfg.delay });
            }

            // Restore original state and re-render the live preview
            delete state._gifHasLine2;
            delete state._gifOrigLine1;
            state.textLine1 = origLine1;
            state.textLine2 = origLine2;
            isTextCacheDirty = true;
            renderCanvas();

            // Encode GIF
            const gif = new GIF({
                workers: 2,
                quality: 10,
                width: CANVAS_WIDTH,
                height: CANVAS_HEIGHT,
                workerScript: workerUrl,
                repeat: 0,
            });

            for (const frame of frameCanvases) {
                gif.addFrame(frame.canvas, { delay: frame.delay });
            }

            gif.on('finished', (blob) => {
                URL.revokeObjectURL(workerUrl);
                currentGifBlobUrl = URL.createObjectURL(blob);

                // Set tweet URL for share button
                const tweetText = encodeURIComponent(t('tweetGif', origLine1));
                const tweetUrl = `https://twitter.com/intent/tweet?text=${tweetText}`;
                if (gifTwitterShareBtn) gifTwitterShareBtn.href = tweetUrl;

                // Switch modal to result state
                if (gifPreview) gifPreview.src = currentGifBlobUrl;
                if (gifModalTitle) gifModalTitle.textContent = t('modalGifDoneTitle');
                if (gifLoadingState) gifLoadingState.style.display = 'none';
                if (gifResultState) gifResultState.style.display = 'block';
                if (gifTwitterShareBtn) gifTwitterShareBtn.style.display = 'inline-flex';
                if (downloadGifBtn) downloadGifBtn.style.display = 'inline-flex';

                startGifSeekbarAnimation();
                generateGifBtn.disabled = false;
            });

            gif.on('error', (err) => {
                URL.revokeObjectURL(workerUrl);
                console.error('GIF error:', err);
                stopGifSeekbarAnimation();
                shareModal.classList.remove('open');
                generateGifBtn.disabled = false;
                showToast(t('toastGifGenFailed'));
            });

            gif.render();

        } catch (err) {
            console.error('GIF generation failed:', err);
            stopGifSeekbarAnimation();
            shareModal.classList.remove('open');
            generateGifBtn.disabled = false;
            showToast(err.message || t('toastGifGenFailed'));
        }
    }

    if (downloadGifBtn) {
        downloadGifBtn.addEventListener('click', () => {
            if (!currentGifBlobUrl) return;
            const link = document.createElement('a');
            const safeName = state.textLine1 ? state.textLine1.replace(/[\\/:*?"<>|]/g, '_') : 'race_title';
            link.download = `uma_race_${safeName}.gif`;
            link.href = currentGifBlobUrl;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showToast(t('toastGifDownloaded'));
        });
    }

    if (closeGifModalBtn) {
        closeGifModalBtn.addEventListener('click', closeShareModal);
    }
    if (closeGifModalHeaderBtn) {
        closeGifModalHeaderBtn.addEventListener('click', closeShareModal);
    }

    if (generateGifBtn) {
        generateGifBtn.addEventListener('click', generateGif);
    }

    // Initialize App & Async Data
    loadNgWords();
    loadRaceList();
    loadOptionList();

    if (document.fonts) {
        document.fonts.ready.then(() => {
            renderCanvasSafe(0);
        });
    }
});
