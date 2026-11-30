(() => {
  "use strict";

  const BOARD_SIZE = 8;
  const STORAGE_KEY = "glowBlocksSaveV1";
  const LANGUAGE_CHANNEL = "glowBlocksLanguageSync";
  const ONLINE_LEADERBOARD_URL = "https://glowblocks-c2e34-default-rtdb.europe-west1.firebasedatabase.app";
  const ONLINE_LEADERBOARD_PATH = "glowBlocksLeaderboard";
  const ONLINE_LEADERBOARD_REFRESH_MS = 30000;
  const ONLINE_LEADERBOARD_TIMEOUT_MS = 6500;
  const CLEAR_DELAY = 330;
  const COIN_MILESTONE_STEP = 10000;
  const COINS_PER_MILESTONE = 500;
  const GOLDEN_BLOCK_REWARD = 100;
  const CUSTOM_SKIN_PRICE = 3000;
  const CUSTOM_SKIN_SIZE = 256;
  const ADMIN_COIN_GRANT = 100000000;
  const COIN_REPORT_LIMIT = 1000000000;
  const CLICKER_GOAL = 100000;
  const CLICKER_SAVE_STEP = 25;
  const CLICKER_REWARD_STEP = 5000;
  const CLICKER_REWARD_MIN = 1;
  const CLICKER_REWARD_MAX = 1000;
  const CUSTOM_BLOCK_GRID_SIZE = BOARD_SIZE;
  const CUSTOM_BLOCK_MAX_CELLS = BOARD_SIZE * BOARD_SIZE;
  const CUSTOM_BLOCK_LIMIT = 20;
  const CUSTOM_BLOCK_CHANCE_MIN = 0.1;
  const CUSTOM_BLOCK_CHANCE_MAX = 70;
  const CUSTOM_BLOCK_CHANCE_DEFAULT = 5;
  const CUSTOM_SKIN_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif", "image/bmp"]);
  const DEVELOPER_CODE = "GLOW-DEV-2702";
  const JULY_EVENT_ID = "july_2026";
  const JULY_EVENT_START = new Date(2026, 6, 1, 0, 0, 0);
  const JULY_EVENT_END = new Date(2026, 7, 1, 0, 0, 0);
  const WINTER_EVENT_ID = "winter_2026";
  const WINTER_EVENT_START = new Date(2026, 10, 30, 0, 0, 0);
  const WINTER_EVENT_END = new Date(2027, 0, 1, 0, 0, 0);
  const WINTER_CALENDAR_START = WINTER_EVENT_START;
  const WINTER_CALENDAR_END = WINTER_EVENT_END;
  const WINTER_CALENDAR_REWARD_PER_DAY = 10;
  const WINTER_CALENDAR_REWARD_MAX = 500;
  const TOPS_RELEASE_AT = new Date(2026, 6, 5, 0, 0, 0);
  const UPDATE_RELEASE_AT = WINTER_EVENT_START;
  const JULY_EVENT_GOALS = [
    { score: 1000, reward: 100 },
    { score: 3000, reward: 250 },
    { score: 5000, reward: 500 },
    { score: 10000, reward: 1000 }
  ];
  const JULY_EVENT_MAX_GOAL = JULY_EVENT_GOALS[JULY_EVENT_GOALS.length - 1].score;
  const WINTER_EVENT_GOALS = [
    { score: 1000, reward: 50 },
    { score: 5000, reward: 200 },
    { score: 10000, reward: 500 },
    { score: 25000, reward: 1900 }
  ];
  const WINTER_EVENT_MAX_GOAL = WINTER_EVENT_GOALS[WINTER_EVENT_GOALS.length - 1].score;
  const COLORS = [
    "#2dd4bf",
    "#5ee789",
    "#ffd166",
    "#ff6b6b",
    "#a78bfa",
    "#60a5fa",
    "#f472b6",
    "#fb923c"
  ];

  const SHAPES = {
    single: [[0, 0]],
    dominoH: [[0, 0], [1, 0]],
    dominoV: [[0, 0], [0, 1]],
    triH: [[0, 0], [1, 0], [2, 0]],
    triV: [[0, 0], [0, 1], [0, 2]],
    l3: [[0, 0], [0, 1], [1, 1]],
    l3Flip: [[1, 0], [0, 1], [1, 1]],
    square2: [[0, 0], [1, 0], [0, 1], [1, 1]],
    line4H: [[0, 0], [1, 0], [2, 0], [3, 0]],
    line4V: [[0, 0], [0, 1], [0, 2], [0, 3]],
    t4: [[0, 0], [1, 0], [2, 0], [1, 1]],
    t4Down: [[1, 0], [0, 1], [1, 1], [2, 1]],
    s4: [[1, 0], [2, 0], [0, 1], [1, 1]],
    z4: [[0, 0], [1, 0], [1, 1], [2, 1]],
    l4: [[0, 0], [0, 1], [0, 2], [1, 2]],
    l4Flip: [[1, 0], [1, 1], [1, 2], [0, 2]],
    line5H: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
    line5V: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
    plus5: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]],
    corner5: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
    corner5Flip: [[2, 0], [2, 1], [2, 2], [1, 2], [0, 2]],
    penta: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]],
    square3: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2]]
  };

  const SHAPE_DATA = Object.entries(SHAPES).reduce((map, [id, cells]) => {
    map[id] = createShapeData(id, cells);
    return map;
  }, {});

  const DIFFICULTIES = {
    easy: {
      label: "Легкий",
      hint: "Меньше крупных фигур и мягкий темп",
      place: 8,
      line: 180,
      combo: 130,
      pool: ["single", "dominoH", "dominoV", "triH", "triV", "l3", "l3Flip", "square2"]
    },
    normal: {
      label: "Нормальный",
      hint: "Сбалансированные фигуры и очки",
      place: 14,
      line: 240,
      combo: 180,
      pool: [
        "single", "dominoH", "dominoV", "triH", "triV", "l3", "l3Flip", "square2",
        "line4H", "line4V", "t4", "t4Down", "s4", "z4", "l4", "l4Flip", "plus5"
      ]
    },
    hard: {
      label: "Сложный",
      hint: "Крупные фигуры, выше риск и награды",
      place: 18,
      line: 320,
      combo: 240,
      pool: [
        "triH", "triV", "square2", "line4H", "line4V", "t4", "t4Down", "s4", "z4",
        "l4", "l4Flip", "line5H", "line5V", "plus5", "corner5", "corner5Flip", "penta", "square3"
      ]
    }
  };

  const ACHIEVEMENTS = [
    { id: "first_block", icon: "1", title: "Первый ход", detail: "Разместите 1 фигуру", test: (save) => save.totalBlocksPlaced >= 1 },
    { id: "block_50", icon: "50", title: "Твердая рука", detail: "Разместите 50 фигур", test: (save) => save.totalBlocksPlaced >= 50 },
    { id: "line_10", icon: "10", title: "Ломатель линий", detail: "Очистите 10 линий", test: (save) => save.totalLinesCleared >= 10 },
    { id: "line_100", icon: "100", title: "Мастер сетки", detail: "Очистите 100 линий", test: (save) => save.totalLinesCleared >= 100 },
    { id: "score_1000", icon: "1K", title: "Неоновый рывок", detail: "Наберите рекорд 1 000", test: (save) => save.highScore >= 1000 },
    { id: "score_5000", icon: "5K", title: "Неоновая легенда", detail: "Наберите рекорд 5 000", test: (save) => save.highScore >= 5000 },
    { id: "combo_3", icon: "3x", title: "Тройная очистка", detail: "Очистите 3 линии за ход", test: (save) => save.bestCombo >= 3 },
    { id: "daily_3", icon: "D3", title: "Ежедневная искра", detail: "Соберите серию 3 дня", test: (save) => save.dailyStreak >= 3 },
    { id: "games_10", icon: "10G", title: "Постоянный игрок", detail: "Сыграйте 10 игр", test: (save) => save.gamesPlayed >= 10 }
  ];

  const LANGUAGES = [
    { code: "ru", name: "Русский", locale: "ru-RU" },
    { code: "en", name: "English", locale: "en-US" },
    { code: "es", name: "Español", locale: "es-ES" },
    { code: "fr", name: "Français", locale: "fr-FR" },
    { code: "pt", name: "Português", locale: "pt-BR" },
    { code: "de", name: "Deutsch", locale: "de-DE" },
    { code: "it", name: "Italiano", locale: "it-IT" },
    { code: "uk", name: "Українська", locale: "uk-UA" }
  ];

  const BLOCK_MATERIALS = [
    { id: "neon", price: 0, preview: "#2dd4bf" },
    { id: "glass", price: 500, preview: "#d9faff" },
    { id: "metal", price: 1000, preview: "#a1a1aa" },
    { id: "crystal", price: 1500, preview: "#a78bfa" },
    { id: "magma", price: 2000, preview: "#fb923c" },
    { id: "galaxy", price: 3000, preview: "#6366f1" },
    { id: "custom", price: CUSTOM_SKIN_PRICE, preview: "#ffd166" },
    { id: "winterSnow", price: 1000, preview: "#dff8ff" },
    { id: "winterCandy", price: 2000, preview: "#ef4444" },
    { id: "winterAurora", price: 5000, preview: "#3dd6a0" }
  ];

  const I18N = {
    ru: {
      "app.title": "Glow Blocks - офлайн игра",
      "top.menu": "Меню",
      "top.pause": "Пауза",
      "top.resume": "Продолжить",
      "top.restart": "Заново",
      "top.soundOn": "Звук",
      "top.soundOff": "Без звука",
      "score.current": "Счет",
      "score.best": "Рекорд",
      "score.mode": "Режим",
      "score.coins": "Монеты",
      "score.piece": "Фигура",
      "score.bonus": "Бонус",
      "score.row": "Строка",
      "score.column": "Столбец",
      "score.combo": "Комбо x{count}",
      "common.close": "Закрыть",
      "common.mainMenu": "Главное меню",
      "board.stageLabel": "Игровое поле",
      "board.gridLabel": "Игровое поле 8 на 8",
      "board.pieceDockLabel": "Доступные фигуры",
      "menu.eyebrow": "Офлайн головоломка",
      "menu.best": "Рекорд",
      "menu.streak": "Серия",
      "menu.play": "Играть",
      "menu.clicker": "Клик-режим",
      "menu.dailyReady": "Ежедневная награда",
      "menu.dailyClaimed": "Награда получена",
      "menu.achievements": "Достижения",
      "menu.stats": "Статистика",
      "menu.updates": "Обновления",
      "menu.event": "Событие июля",
      "menu.eventReady": "Событие: награда готова",
      "menu.shop": "Магазин",
      "menu.leaderboard": "Топы",
      "menu.developer": "Разработчик",
      "menu.settings": "Настройки",
      "pause.eyebrow": "Пауза",
      "pause.title": "Передышка",
      "pause.resume": "Продолжить",
      "gameOver.eyebrow": "Конец игры",
      "gameOver.lines": "Линии",
      "updates.eyebrow": "Обновления",
      "updates.title": "Последнее обновление",
      "updates.close": "Закрыть обновления",
      "updates.statusSoon": "Следующее обновление скоро",
      "updates.statusReleased": "Обновление уже вышло",
      "updates.timerSoon": "Осталось {time}",
      "updates.timerReleased": "Вышло 30 ноября 2026",
      "updates.dateLabel": "Дата",
      "updates.dateValue": "30 ноября 2026",
      "updates.noteLabel": "Что добавлено",
      "updates.note": "Зимнее событие, снег и новогоднее оформление; три праздничных скина за 1 000, 2 000 и 5 000 монет; календарь ежедневных наград с растущей серией до 1 января. После получения награды календарь закрывается автоматически.",
      "leaderboard.eyebrow": "Топы",
      "leaderboard.title": "Лучшие счета",
      "leaderboard.close": "Закрыть топы",
      "leaderboard.name": "Имя игрока",
      "leaderboard.nameHint": "Это имя будет записываться в топ после игры.",
      "leaderboard.empty": "Пока нет настоящих игроков в топе",
      "leaderboard.locked": "Топы откроются 5 июля 2026",
      "leaderboard.tabReal": "Без ботов",
      "leaderboard.tabBots": "С ботами",
      "leaderboard.player": "Игрок",
      "leaderboard.bot": "Бот",
      "leaderboard.you": "Ты здесь",
      "leaderboard.developer": "Разработчик",
      "leaderboard.details": "Статистика",
      "leaderboard.type": "Тип",
      "leaderboard.date": "Дата",
      "leaderboard.lines": "Линии",
      "leaderboard.blocks": "Фигуры",
      "leaderboard.difficulty": "Сложность",
      "leaderboard.status": "Статус",
      "leaderboard.active": "Активен",
      "leaderboard.banned": "Забанен",
      "leaderboard.ban": "Забанить",
      "leaderboard.unban": "Разбанить",
      "leaderboard.admin": "Админ",
      "leaderboard.makeAdmin": "Сделать админом",
      "leaderboard.removeAdmin": "Убрать админа",
      "leaderboard.coins": "Монеты",
      "leaderboard.reported": "Отчет разработчику",
      "leaderboard.reportedHint": "У игрока больше 1 000 000 000 монет. Разработчик может проверить профиль и забанить.",
      "leaderboard.giveAdminCoins": "Выдать админу монеты",
      "leaderboard.selectHint": "Нажмите на игрока, чтобы посмотреть статистику",
      "clicker.eyebrow": "Режим 5 июля",
      "clicker.title": "Клик-режим",
      "clicker.close": "Закрыть клик-режим",
      "clicker.tap": "Кликать круг",
      "clicker.progress": "Кликай круг и доберись до 100 000. Каждые 5 000 кликов дают случайную награду от 1 до 1 000 монет.",
      "clicker.complete": "Цель выполнена",
      "clicker.rewardToast": "+{amount} монет за {clicks} кликов",
      "clicker.you": "Ты",
      "clicker.locked": "Клик-режим откроется 5 июля 2026",
      "developer.eyebrow": "Режим разработчика",
      "developer.loginTitle": "Вход разработчика",
      "developer.codeLabel": "Код доступа",
      "developer.codeHint": "Код вводится только один раз и сохраняется в браузере.",
      "developer.unlock": "Войти",
      "developer.title": "Настройки разработчика",
      "developer.close": "Закрыть разработчика",
      "developer.score": "Счет",
      "developer.highScore": "Рекорд",
      "developer.coins": "Монеты",
      "developer.material": "Материал",
      "developer.apply": "Применить",
      "developer.unlockMaterials": "Открыть материалы",
      "developer.clearBoard": "Очистить поле",
      "developer.newPieces": "Новые фигуры",
      "developer.goldBlock": "Золотой блок",
      "developer.openTops": "Открыть топы сейчас",
      "developer.openTopsHint": "Показывает кнопку топов до 5 июля.",
      "developer.freeShop": "Бесплатный магазин",
      "developer.freeShopHint": "Материалы покупаются без монет.",
      "toast.developerUnlocked": "Режим разработчика открыт",
      "toast.developerWrongCode": "Неверный код",
      "toast.developerApplied": "Применено",
      "toast.adminPromoted": "Игрок стал админом",
      "toast.adminRemoved": "Админ снят",
      "toast.adminCoinsAdded": "+{amount} монет админу",
      "toast.leaderboardReport": "Отчет отправлен разработчику",
      "event.eyebrow": "Событие июля",
      "event.title": "Июльский рывок",
      "event.close": "Закрыть событие",
      "event.goalTitle": "Цели события",
      "event.progressTitle": "Общий прогресс",
      "event.goalText": "Набирайте очки с 1 июля до 1 августа и забирайте монеты за каждую цель.",
      "event.statusSoon": "Начнется 1 июля",
      "event.statusActive": "Идет событие",
      "event.statusEnded": "Событие завершено",
      "event.timerStarts": "До начала {time}",
      "event.timerEnds": "До конца {time}",
      "event.timerEnded": "Завершилось 1 августа",
      "event.claimAll": "Забрать доступные награды",
      "event.noRewards": "Нет доступных наград",
      "event.claim": "Забрать",
      "event.claimed": "Получено",
      "event.locked": "Нужно {score}",
      "event.reward": "+{amount} монет",
      "event.goalReached": "Цель {score} очков достигнута",
      "event.rewardToast": "+{amount} монет за событие",
      "shop.eyebrow": "Магазин",
      "shop.title": "Материалы и скины",
      "shop.close": "Закрыть магазин",
      "settings.eyebrow": "Настройки",
      "settings.title": "Параметры игры",
      "settings.close": "Закрыть настройки",
      "settings.difficulty": "Сложность",
      "settings.language": "Язык",
      "settings.languageHint": "Русский язык по умолчанию",
      "settings.sound": "Звук",
      "settings.soundOnHint": "Эффекты включены",
      "settings.soundOffHint": "Эффекты выключены",
      "settings.materials": "Материал блоков",
      "settings.materialHint": "500 монет за каждые 10 000 очков. Новый купленный материал сразу заменяет активный стиль.",
      "wallet.balance": "Баланс",
      "material.status.selected": "Выбрано",
      "material.status.owned": "Выбрать",
      "material.status.buy": "Купить и выбрать {price}",
      "material.status.need": "Нужно {price}",
      "skin.uploadButton": "Загрузить свой скин",
      "skin.uploadHint": "Только фото. Стоимость {price} монет.",
      "skin.replaceHint": "Загрузить новое фото за {price} монет",
      "skin.photoOnly": "Можно загрузить только фото: JPG, PNG, WEBP, GIF или BMP.",
      "skin.processing": "Готовим скин...",
      "toast.coins": "Монеты",
      "toast.coinsEarned": "+{amount} монет за {score} очков",
      "toast.goldenBlock": "Золотой блок",
      "toast.goldenBlockReward": "+{amount} монет за июльский бонус",
      "toast.skinUploaded": "Скин загружен и выбран",
      "toast.photoOnly": "Нужна фотография",
      "toast.skinUploadFailed": "Не удалось загрузить фото",
      "toast.materialBought": "Материал куплен и выбран",
      "toast.materialSelected": "Материал выбран",
      "toast.notEnoughCoins": "Не хватает монет",
      "material.neon.name": "Неон",
      "material.neon.detail": "Классическое яркое свечение",
      "material.glass.name": "Стекло",
      "material.glass.detail": "Полупрозрачные блоки с бликами",
      "material.metal.name": "Металл",
      "material.metal.detail": "Холодный блеск и тяжелая фактура",
      "material.crystal.name": "Кристалл",
      "material.crystal.detail": "Острые грани и сияние",
      "material.magma.name": "Магма",
      "material.magma.detail": "Горячая лава и огненные трещины",
      "material.galaxy.name": "Галактика",
      "material.galaxy.detail": "Темный космос со звездным свечением",
      "material.custom.name": "Свой фото-скин",
      "material.custom.detail": "Фото на кубиках",
      "difficulty.easy.label": "Легкий",
      "difficulty.easy.hint": "Меньше крупных фигур и мягкий темп",
      "difficulty.normal.label": "Нормальный",
      "difficulty.normal.hint": "Сбалансированные фигуры и очки",
      "difficulty.hard.label": "Сложный",
      "difficulty.hard.hint": "Крупные фигуры, выше риск и награды",
      "stats.eyebrow": "Статистика",
      "stats.title": "Ваш прогресс",
      "stats.close": "Закрыть статистику",
      "stats.highScore": "Лучший счет",
      "stats.gamesPlayed": "Сыграно игр",
      "stats.blocksPlaced": "Всего размещено блоков",
      "stats.linesCleared": "Всего очищено линий",
      "achievements.eyebrow": "Достижения",
      "achievements.title": "Награды",
      "achievements.close": "Закрыть достижения",
      "achievements.unlocked": "Открыто {date}",
      "daily.eyebrow": "Ежедневная награда",
      "daily.ready": "Бонус готов",
      "daily.claimed": "Сегодня получено",
      "daily.boost": "бонус к счету",
      "daily.streak": "Серия",
      "daily.banked": "В запасе",
      "daily.claim": "Забрать",
      "daily.claimedButton": "Получено",
      "status.ready": "Готово",
      "status.newGame": "Новая игра",
      "status.paused": "Пауза",
      "status.go": "Вперед",
      "status.blocksReady": "Фигуры готовы",
      "status.gameOver": "Конец игры",
      "status.dailyBonus": "Ежедневный бонус",
      "toast.difficulty": "Сложность",
      "toast.language": "Язык",
      "toast.achievement": "Достижение",
      "toast.dailyReward": "Ежедневная награда",
      "toast.dailyBanked": "+{amount} в запасе",
      "toast.event": "Событие июля",
      "achievement.first_block.title": "Первый ход",
      "achievement.first_block.detail": "Разместите 1 фигуру",
      "achievement.block_50.title": "Твердая рука",
      "achievement.block_50.detail": "Разместите 50 фигур",
      "achievement.line_10.title": "Ломатель линий",
      "achievement.line_10.detail": "Очистите 10 линий",
      "achievement.line_100.title": "Мастер сетки",
      "achievement.line_100.detail": "Очистите 100 линий",
      "achievement.score_1000.title": "Неоновый рывок",
      "achievement.score_1000.detail": "Наберите рекорд 1 000",
      "achievement.score_5000.title": "Неоновая легенда",
      "achievement.score_5000.detail": "Наберите рекорд 5 000",
      "achievement.combo_3.title": "Тройная очистка",
      "achievement.combo_3.detail": "Очистите 3 линии за ход",
      "achievement.daily_3.title": "Ежедневная искра",
      "achievement.daily_3.detail": "Соберите серию 3 дня",
      "achievement.games_10.title": "Постоянный игрок",
      "achievement.games_10.detail": "Сыграйте 10 игр"
    },
    en: {
      "app.title": "Glow Blocks - offline game",
      "top.menu": "Menu",
      "top.pause": "Pause",
      "top.resume": "Resume",
      "top.restart": "Restart",
      "top.soundOn": "Sound",
      "top.soundOff": "Muted",
      "score.current": "Score",
      "score.best": "Best",
      "score.mode": "Mode",
      "score.coins": "Coins",
      "score.piece": "Piece",
      "score.bonus": "Bonus",
      "score.row": "Row",
      "score.column": "Column",
      "score.combo": "Combo x{count}",
      "common.close": "Close",
      "common.mainMenu": "Main Menu",
      "board.stageLabel": "Game board",
      "board.gridLabel": "8 by 8 game board",
      "board.pieceDockLabel": "Available pieces",
      "menu.eyebrow": "Offline puzzle",
      "menu.best": "Best",
      "menu.streak": "Streak",
      "menu.play": "Play",
      "menu.clicker": "Click Mode",
      "menu.dailyReady": "Daily Reward",
      "menu.dailyClaimed": "Daily Claimed",
      "menu.achievements": "Achievements",
      "menu.stats": "Statistics",
      "menu.updates": "Updates",
      "menu.event": "July Event",
      "menu.eventReady": "Event: reward ready",
      "menu.shop": "Shop",
      "menu.leaderboard": "Top scores",
      "menu.settings": "Settings",
      "pause.eyebrow": "Paused",
      "pause.title": "Take Five",
      "pause.resume": "Resume",
      "gameOver.eyebrow": "Game Over",
      "gameOver.lines": "Lines",
      "updates.eyebrow": "Updates",
      "updates.title": "Latest update",
      "updates.close": "Close updates",
      "updates.statusSoon": "Next update is coming",
      "updates.statusReleased": "Update is live",
      "updates.timerSoon": "{time} left",
      "updates.timerReleased": "Released on November 30, 2026",
      "updates.dateLabel": "Date",
      "updates.dateValue": "November 30, 2026",
      "updates.noteLabel": "Added in this update",
      "updates.note": "Winter event, snow, and holiday decorations; three festive skins for 1,000, 2,000, and 5,000 coins; a daily reward calendar with a growing streak through January 1. The calendar closes automatically after claiming a reward.",
      "leaderboard.eyebrow": "Top scores",
      "leaderboard.title": "Best scores",
      "leaderboard.close": "Close top scores",
      "leaderboard.name": "Player name",
      "leaderboard.nameHint": "This name is saved to the leaderboard after a game.",
      "leaderboard.empty": "No real players in the top yet",
      "leaderboard.locked": "Top scores open on July 5, 2026",
      "leaderboard.tabReal": "No bots",
      "leaderboard.tabBots": "With bots",
      "leaderboard.player": "Player",
      "leaderboard.bot": "Bot",
      "leaderboard.you": "You are here",
      "leaderboard.developer": "Developer",
      "developer.eyebrow": "Developer Mode",
      "developer.loginTitle": "Developer Login",
      "developer.codeLabel": "Access code",
      "developer.codeHint": "Enter the code once. It is saved in this browser.",
      "developer.unlock": "Enter",
      "developer.title": "Developer Settings",
      "developer.close": "Close developer",
      "developer.score": "Score",
      "developer.highScore": "Best score",
      "developer.coins": "Coins",
      "developer.material": "Material",
      "developer.apply": "Apply",
      "developer.unlockMaterials": "Unlock materials",
      "developer.clearBoard": "Clear board",
      "developer.newPieces": "New pieces",
      "developer.goldBlock": "Golden block",
      "developer.openTops": "Open tops now",
      "developer.openTopsHint": "Shows the tops button before July 5.",
      "developer.freeShop": "Free shop",
      "developer.freeShopHint": "Materials can be bought without coins.",
      "event.eyebrow": "July Event",
      "event.title": "July Rush",
      "event.close": "Close event",
      "event.goalTitle": "Event goals",
      "event.progressTitle": "Total progress",
      "event.goalText": "Score points from July 1 to August 1 and claim coins for each goal.",
      "event.statusSoon": "Starts July 1",
      "event.statusActive": "Event active",
      "event.statusEnded": "Event ended",
      "event.timerStarts": "Starts in {time}",
      "event.timerEnds": "Ends in {time}",
      "event.timerEnded": "Ended on August 1",
      "event.claimAll": "Claim available rewards",
      "event.noRewards": "No rewards ready",
      "event.claim": "Claim",
      "event.claimed": "Claimed",
      "event.locked": "Need {score}",
      "event.reward": "+{amount} coins",
      "event.goalReached": "{score} score goal reached",
      "event.rewardToast": "+{amount} event coins",
      "shop.eyebrow": "Shop",
      "shop.title": "Materials and skins",
      "shop.close": "Close shop",
      "settings.eyebrow": "Settings",
      "settings.title": "Game Setup",
      "settings.close": "Close settings",
      "settings.difficulty": "Difficulty",
      "settings.language": "Language",
      "settings.languageHint": "Russian is the default language",
      "settings.sound": "Sound",
      "settings.soundOnHint": "Effects enabled",
      "settings.soundOffHint": "Effects muted",
      "settings.materials": "Block material",
      "settings.materialHint": "Earn 500 coins for every 10,000 score. A newly bought material immediately replaces the active style.",
      "wallet.balance": "Balance",
      "material.status.selected": "Selected",
      "material.status.owned": "Select",
      "material.status.buy": "Buy and select {price}",
      "material.status.need": "Need {price}",
      "skin.uploadButton": "Upload your skin",
      "skin.uploadHint": "Photos only. Cost: {price} coins.",
      "skin.replaceHint": "Upload a new photo for {price} coins",
      "skin.photoOnly": "Only photos are allowed: JPG, PNG, WEBP, GIF, or BMP.",
      "skin.processing": "Preparing skin...",
      "toast.coins": "Coins",
      "toast.coinsEarned": "+{amount} coins for {score} score",
      "toast.goldenBlock": "Golden block",
      "toast.goldenBlockReward": "+{amount} coins for the July bonus",
      "toast.skinUploaded": "Skin uploaded and selected",
      "toast.photoOnly": "Photo required",
      "toast.skinUploadFailed": "Could not load photo",
      "toast.materialBought": "Material bought and selected",
      "toast.materialSelected": "Material selected",
      "toast.notEnoughCoins": "Not enough coins",
      "material.neon.name": "Neon",
      "material.neon.detail": "Classic bright glow",
      "material.glass.name": "Glass",
      "material.glass.detail": "Translucent blocks with highlights",
      "material.metal.name": "Metal",
      "material.metal.detail": "Cool shine and heavy texture",
      "material.crystal.name": "Crystal",
      "material.crystal.detail": "Sharp facets and sparkle",
      "material.magma.name": "Magma",
      "material.magma.detail": "Hot lava and fiery cracks",
      "material.galaxy.name": "Galaxy",
      "material.galaxy.detail": "Dark space with starry glow",
      "material.custom.name": "Custom photo skin",
      "material.custom.detail": "Your photo on the blocks",
      "difficulty.easy.label": "Easy",
      "difficulty.easy.hint": "Smaller pieces and a gentler pace",
      "difficulty.normal.label": "Normal",
      "difficulty.normal.hint": "Balanced pieces and scoring",
      "difficulty.hard.label": "Hard",
      "difficulty.hard.hint": "Larger pieces, higher risk and rewards",
      "stats.eyebrow": "Statistics",
      "stats.title": "Your Progress",
      "stats.close": "Close statistics",
      "stats.highScore": "Best score",
      "stats.gamesPlayed": "Games played",
      "stats.blocksPlaced": "Total pieces placed",
      "stats.linesCleared": "Total lines cleared",
      "achievements.eyebrow": "Achievements",
      "achievements.title": "Milestones",
      "achievements.close": "Close achievements",
      "achievements.unlocked": "Unlocked {date}",
      "daily.eyebrow": "Daily Reward",
      "daily.ready": "Bonus Ready",
      "daily.claimed": "Claimed Today",
      "daily.boost": "score boost",
      "daily.streak": "Streak",
      "daily.banked": "Banked",
      "daily.claim": "Claim",
      "daily.claimedButton": "Claimed",
      "status.ready": "Ready",
      "status.newGame": "New Game",
      "status.paused": "Paused",
      "status.go": "Go",
      "status.blocksReady": "Pieces Ready",
      "status.gameOver": "Game Over",
      "status.dailyBonus": "Daily Bonus",
      "toast.difficulty": "Difficulty",
      "toast.language": "Language",
      "toast.achievement": "Achievement",
      "toast.dailyReward": "Daily Reward",
      "toast.dailyBanked": "+{amount} banked",
      "toast.event": "July Event",
      "achievement.first_block.title": "First Drop",
      "achievement.first_block.detail": "Place 1 piece",
      "achievement.block_50.title": "Steady Hands",
      "achievement.block_50.detail": "Place 50 pieces",
      "achievement.line_10.title": "Line Breaker",
      "achievement.line_10.detail": "Clear 10 lines",
      "achievement.line_100.title": "Grid Master",
      "achievement.line_100.detail": "Clear 100 lines",
      "achievement.score_1000.title": "Glow Run",
      "achievement.score_1000.detail": "Reach a 1,000 best score",
      "achievement.score_5000.title": "Neon Legend",
      "achievement.score_5000.detail": "Reach a 5,000 best score",
      "achievement.combo_3.title": "Triple Clear",
      "achievement.combo_3.detail": "Clear 3 lines at once",
      "achievement.daily_3.title": "Daily Spark",
      "achievement.daily_3.detail": "Build a 3 day streak",
      "achievement.games_10.title": "Regular",
      "achievement.games_10.detail": "Play 10 games"
    },
    es: {
      "app.title": "Glow Blocks - juego sin conexión",
      "top.menu": "Menú",
      "top.pause": "Pausa",
      "top.resume": "Continuar",
      "top.restart": "Reiniciar",
      "top.soundOn": "Sonido",
      "top.soundOff": "Silencio",
      "score.current": "Puntos",
      "score.best": "Récord",
      "score.mode": "Modo",
      "score.coins": "Monedas",
      "score.piece": "Pieza",
      "score.bonus": "Bono",
      "score.row": "Fila",
      "score.column": "Columna",
      "score.combo": "Combo x{count}",
      "common.close": "Cerrar",
      "common.mainMenu": "Menú principal",
      "board.stageLabel": "Tablero de juego",
      "board.gridLabel": "Tablero 8 por 8",
      "board.pieceDockLabel": "Piezas disponibles",
      "menu.eyebrow": "Puzzle sin conexión",
      "menu.best": "Récord",
      "menu.streak": "Racha",
      "menu.play": "Jugar",
      "menu.clicker": "Modo clics",
      "menu.dailyReady": "Recompensa diaria",
      "menu.dailyClaimed": "Recompensa recibida",
      "menu.achievements": "Logros",
      "menu.stats": "Estadísticas",
      "menu.updates": "Actualizaciones",
      "menu.event": "Evento de julio",
      "menu.eventReady": "Evento: recompensa lista",
      "menu.shop": "Tienda",
      "menu.leaderboard": "Tops",
      "menu.settings": "Ajustes",
      "pause.eyebrow": "Pausa",
      "pause.title": "Descanso",
      "pause.resume": "Continuar",
      "gameOver.eyebrow": "Fin del juego",
      "gameOver.lines": "Líneas",
      "updates.eyebrow": "Actualizaciones",
      "updates.title": "Última actualización",
      "updates.close": "Cerrar actualizaciones",
      "updates.statusSoon": "La próxima actualización llega pronto",
      "updates.statusReleased": "La actualización ya está disponible",
      "updates.timerSoon": "Faltan {time}",
      "updates.timerReleased": "Publicada el 30 de noviembre de 2026",
      "updates.dateLabel": "Fecha",
      "updates.dateValue": "30 de noviembre de 2026",
      "updates.noteLabel": "Novedades incluidas",
      "updates.note": "Evento de invierno, nieve y decoración navideña; tres aspectos festivos por 1 000, 2 000 y 5 000 monedas; calendario de recompensas diarias con racha creciente hasta el 1 de enero. El calendario se cierra automáticamente al recoger la recompensa.",
      "leaderboard.eyebrow": "Tops",
      "leaderboard.title": "Mejores puntuaciones",
      "leaderboard.close": "Cerrar tops",
      "leaderboard.name": "Nombre del jugador",
      "leaderboard.nameHint": "Este nombre se guarda en el top al terminar una partida.",
      "leaderboard.empty": "Todavía no hay jugadores reales en el top",
      "leaderboard.locked": "Los tops se abren el 5 de julio de 2026",
      "leaderboard.tabReal": "Sin bots",
      "leaderboard.tabBots": "Con bots",
      "leaderboard.player": "Jugador",
      "leaderboard.bot": "Bot",
      "leaderboard.you": "Estas aqui",
      "leaderboard.developer": "Desarrollador",
      "developer.eyebrow": "Modo desarrollador",
      "developer.loginTitle": "Entrada de desarrollador",
      "developer.codeLabel": "Codigo de acceso",
      "developer.codeHint": "El codigo se introduce una vez y se guarda en el navegador.",
      "developer.unlock": "Entrar",
      "developer.title": "Ajustes de desarrollador",
      "developer.close": "Cerrar desarrollador",
      "developer.score": "Puntuacion",
      "developer.highScore": "Record",
      "developer.coins": "Monedas",
      "developer.material": "Material",
      "developer.apply": "Aplicar",
      "developer.unlockMaterials": "Abrir materiales",
      "developer.clearBoard": "Limpiar tablero",
      "developer.newPieces": "Nuevas piezas",
      "developer.goldBlock": "Bloque dorado",
      "developer.openTops": "Abrir tops ahora",
      "developer.openTopsHint": "Muestra el boton de tops antes del 5 de julio.",
      "developer.freeShop": "Tienda gratis",
      "developer.freeShopHint": "Los materiales se compran sin monedas.",
      "event.eyebrow": "Evento de julio",
      "event.title": "Impulso de julio",
      "event.close": "Cerrar evento",
      "event.goalTitle": "Objetivos del evento",
      "event.progressTitle": "Progreso total",
      "event.goalText": "Consigue puntos del 1 de julio al 1 de agosto y recibe monedas por cada objetivo.",
      "event.statusSoon": "Empieza el 1 de julio",
      "event.statusActive": "Evento activo",
      "event.statusEnded": "Evento terminado",
      "event.timerStarts": "Empieza en {time}",
      "event.timerEnds": "Termina en {time}",
      "event.timerEnded": "Terminó el 1 de agosto",
      "event.claimAll": "Recibir recompensas listas",
      "event.noRewards": "No hay recompensas listas",
      "event.claim": "Recibir",
      "event.claimed": "Recibido",
      "event.locked": "Faltan {score}",
      "event.reward": "+{amount} monedas",
      "event.goalReached": "Objetivo de {score} puntos alcanzado",
      "event.rewardToast": "+{amount} monedas del evento",
      "shop.eyebrow": "Tienda",
      "shop.title": "Materiales y skins",
      "shop.close": "Cerrar tienda",
      "settings.eyebrow": "Ajustes",
      "settings.title": "Configuración",
      "settings.close": "Cerrar ajustes",
      "settings.difficulty": "Dificultad",
      "settings.language": "Idioma",
      "settings.languageHint": "El ruso es el idioma predeterminado",
      "settings.sound": "Sonido",
      "settings.soundOnHint": "Efectos activados",
      "settings.soundOffHint": "Efectos desactivados",
      "settings.materials": "Material de bloques",
      "settings.materialHint": "Gana 500 monedas por cada 10.000 puntos. Un material nuevo reemplaza al estilo activo.",
      "wallet.balance": "Saldo",
      "material.status.selected": "Seleccionado",
      "material.status.owned": "Elegir",
      "material.status.buy": "Comprar y elegir {price}",
      "material.status.need": "Faltan {price}",
      "skin.uploadButton": "Subir tu skin",
      "skin.uploadHint": "Solo fotos. Cuesta {price} monedas.",
      "skin.replaceHint": "Subir una nueva foto por {price} monedas",
      "skin.photoOnly": "Solo se permiten fotos: JPG, PNG, WEBP, GIF o BMP.",
      "skin.processing": "Preparando skin...",
      "toast.coins": "Monedas",
      "toast.coinsEarned": "+{amount} monedas por {score} puntos",
      "toast.goldenBlock": "Bloque dorado",
      "toast.goldenBlockReward": "+{amount} monedas por el bono de julio",
      "toast.skinUploaded": "Skin subida y seleccionada",
      "toast.photoOnly": "Se necesita una foto",
      "toast.skinUploadFailed": "No se pudo cargar la foto",
      "toast.materialBought": "Material comprado y elegido",
      "toast.materialSelected": "Material seleccionado",
      "toast.notEnoughCoins": "No hay suficientes monedas",
      "material.neon.name": "Neón",
      "material.neon.detail": "Brillo clásico intenso",
      "material.glass.name": "Vidrio",
      "material.glass.detail": "Bloques translúcidos con reflejos",
      "material.metal.name": "Metal",
      "material.metal.detail": "Brillo frío y textura pesada",
      "material.crystal.name": "Cristal",
      "material.crystal.detail": "Facetas marcadas y destellos",
      "material.magma.name": "Magma",
      "material.magma.detail": "Lava caliente y grietas ardientes",
      "material.galaxy.name": "Galaxia",
      "material.galaxy.detail": "Espacio oscuro con brillo estelar",
      "material.custom.name": "Skin de foto",
      "material.custom.detail": "Tu foto en los bloques",
      "difficulty.easy.label": "Fácil",
      "difficulty.easy.hint": "Piezas más pequeñas y ritmo suave",
      "difficulty.normal.label": "Normal",
      "difficulty.normal.hint": "Piezas y puntuación equilibradas",
      "difficulty.hard.label": "Difícil",
      "difficulty.hard.hint": "Piezas grandes, más riesgo y recompensa",
      "stats.eyebrow": "Estadísticas",
      "stats.title": "Tu progreso",
      "stats.close": "Cerrar estadísticas",
      "stats.highScore": "Mejor puntuación",
      "stats.gamesPlayed": "Partidas jugadas",
      "stats.blocksPlaced": "Piezas colocadas",
      "stats.linesCleared": "Líneas eliminadas",
      "achievements.eyebrow": "Logros",
      "achievements.title": "Metas",
      "achievements.close": "Cerrar logros",
      "achievements.unlocked": "Desbloqueado {date}",
      "daily.eyebrow": "Recompensa diaria",
      "daily.ready": "Bono listo",
      "daily.claimed": "Recibido hoy",
      "daily.boost": "bono de puntos",
      "daily.streak": "Racha",
      "daily.banked": "Guardado",
      "daily.claim": "Recibir",
      "daily.claimedButton": "Recibido",
      "status.ready": "Listo",
      "status.newGame": "Nueva partida",
      "status.paused": "Pausa",
      "status.go": "Vamos",
      "status.blocksReady": "Piezas listas",
      "status.gameOver": "Fin del juego",
      "status.dailyBonus": "Bono diario",
      "toast.difficulty": "Dificultad",
      "toast.language": "Idioma",
      "toast.achievement": "Logro",
      "toast.dailyReward": "Recompensa diaria",
      "toast.dailyBanked": "+{amount} guardado",
      "toast.event": "Evento de julio",
      "achievement.first_block.title": "Primera caída",
      "achievement.first_block.detail": "Coloca 1 pieza",
      "achievement.block_50.title": "Manos firmes",
      "achievement.block_50.detail": "Coloca 50 piezas",
      "achievement.line_10.title": "Rompe líneas",
      "achievement.line_10.detail": "Elimina 10 líneas",
      "achievement.line_100.title": "Maestro de la cuadrícula",
      "achievement.line_100.detail": "Elimina 100 líneas",
      "achievement.score_1000.title": "Carrera brillante",
      "achievement.score_1000.detail": "Alcanza un récord de 1.000",
      "achievement.score_5000.title": "Leyenda neón",
      "achievement.score_5000.detail": "Alcanza un récord de 5.000",
      "achievement.combo_3.title": "Triple limpieza",
      "achievement.combo_3.detail": "Elimina 3 líneas a la vez",
      "achievement.daily_3.title": "Chispa diaria",
      "achievement.daily_3.detail": "Consigue una racha de 3 días",
      "achievement.games_10.title": "Constante",
      "achievement.games_10.detail": "Juega 10 partidas"
    },
    fr: {
      "app.title": "Glow Blocks - jeu hors ligne",
      "top.menu": "Menu",
      "top.pause": "Pause",
      "top.resume": "Reprendre",
      "top.restart": "Recommencer",
      "top.soundOn": "Son",
      "top.soundOff": "Muet",
      "score.current": "Score",
      "score.best": "Record",
      "score.mode": "Mode",
      "score.coins": "Pièces",
      "score.piece": "Pièce",
      "score.bonus": "Bonus",
      "score.row": "Ligne",
      "score.column": "Colonne",
      "score.combo": "Combo x{count}",
      "common.close": "Fermer",
      "common.mainMenu": "Menu principal",
      "board.stageLabel": "Plateau de jeu",
      "board.gridLabel": "Plateau 8 par 8",
      "board.pieceDockLabel": "Pièces disponibles",
      "menu.eyebrow": "Puzzle hors ligne",
      "menu.best": "Record",
      "menu.streak": "Série",
      "menu.play": "Jouer",
      "menu.clicker": "Mode clics",
      "menu.dailyReady": "Récompense quotidienne",
      "menu.dailyClaimed": "Récompense obtenue",
      "menu.achievements": "Succès",
      "menu.stats": "Statistiques",
      "menu.updates": "Mises à jour",
      "menu.event": "Événement de juillet",
      "menu.eventReady": "Événement : récompense prête",
      "menu.shop": "Boutique",
      "menu.leaderboard": "Tops",
      "menu.settings": "Réglages",
      "pause.eyebrow": "Pause",
      "pause.title": "Petite pause",
      "pause.resume": "Reprendre",
      "gameOver.eyebrow": "Fin de partie",
      "gameOver.lines": "Lignes",
      "updates.eyebrow": "Mises à jour",
      "updates.title": "Dernière mise à jour",
      "updates.close": "Fermer les mises à jour",
      "updates.statusSoon": "La prochaine mise à jour arrive bientôt",
      "updates.statusReleased": "La mise à jour est disponible",
      "updates.timerSoon": "Reste {time}",
      "updates.timerReleased": "Disponible le 30 novembre 2026",
      "updates.dateLabel": "Date",
      "updates.dateValue": "30 novembre 2026",
      "updates.noteLabel": "Nouveautés incluses",
      "updates.note": "Événement d’hiver, neige et décorations de fête ; trois apparences festives à 1 000, 2 000 et 5 000 pièces ; calendrier de récompenses quotidiennes avec une série croissante jusqu’au 1er janvier. Le calendrier se ferme automatiquement après la récupération de la récompense.",
      "leaderboard.eyebrow": "Tops",
      "leaderboard.title": "Meilleurs scores",
      "leaderboard.close": "Fermer les tops",
      "leaderboard.name": "Nom du joueur",
      "leaderboard.nameHint": "Ce nom est enregistre dans les tops apres une partie.",
      "leaderboard.empty": "Aucun vrai joueur dans le top pour le moment",
      "leaderboard.locked": "Les tops ouvrent le 5 juillet 2026",
      "leaderboard.tabReal": "Sans bots",
      "leaderboard.tabBots": "Avec bots",
      "leaderboard.player": "Joueur",
      "leaderboard.bot": "Bot",
      "leaderboard.you": "Vous etes ici",
      "leaderboard.developer": "Developpeur",
      "developer.eyebrow": "Mode developpeur",
      "developer.loginTitle": "Connexion developpeur",
      "developer.codeLabel": "Code d'acces",
      "developer.codeHint": "Le code est saisi une fois et reste dans le navigateur.",
      "developer.unlock": "Entrer",
      "developer.title": "Reglages developpeur",
      "developer.close": "Fermer developpeur",
      "developer.score": "Score",
      "developer.highScore": "Record",
      "developer.coins": "Pieces",
      "developer.material": "Materiau",
      "developer.apply": "Appliquer",
      "developer.unlockMaterials": "Debloquer les materiaux",
      "developer.clearBoard": "Vider le plateau",
      "developer.newPieces": "Nouvelles pieces",
      "developer.goldBlock": "Bloc dore",
      "developer.openTops": "Ouvrir les tops",
      "developer.openTopsHint": "Affiche le bouton des tops avant le 5 juillet.",
      "developer.freeShop": "Boutique gratuite",
      "developer.freeShopHint": "Les materiaux s'achetent sans pieces.",
      "event.eyebrow": "Événement de juillet",
      "event.title": "Rush de juillet",
      "event.close": "Fermer l'événement",
      "event.goalTitle": "Objectifs de l'événement",
      "event.progressTitle": "Progression totale",
      "event.goalText": "Marquez des points du 1er juillet au 1er août et obtenez des pièces pour chaque objectif.",
      "event.statusSoon": "Commence le 1er juillet",
      "event.statusActive": "Événement actif",
      "event.statusEnded": "Événement terminé",
      "event.timerStarts": "Début dans {time}",
      "event.timerEnds": "Fin dans {time}",
      "event.timerEnded": "Terminé le 1er août",
      "event.claimAll": "Recevoir les récompenses prêtes",
      "event.noRewards": "Aucune récompense prête",
      "event.claim": "Recevoir",
      "event.claimed": "Reçu",
      "event.locked": "Il faut {score}",
      "event.reward": "+{amount} pièces",
      "event.goalReached": "Objectif de {score} points atteint",
      "event.rewardToast": "+{amount} pièces d'événement",
      "shop.eyebrow": "Boutique",
      "shop.title": "Matériaux et skins",
      "shop.close": "Fermer la boutique",
      "settings.eyebrow": "Réglages",
      "settings.title": "Configuration",
      "settings.close": "Fermer les réglages",
      "settings.difficulty": "Difficulté",
      "settings.language": "Langue",
      "settings.languageHint": "Le russe est la langue par défaut",
      "settings.sound": "Son",
      "settings.soundOnHint": "Effets activés",
      "settings.soundOffHint": "Effets coupés",
      "settings.materials": "Matériau des blocs",
      "settings.materialHint": "Gagnez 500 pièces tous les 10 000 points. Un nouveau matériau remplace le style actif.",
      "wallet.balance": "Solde",
      "material.status.selected": "Sélectionné",
      "material.status.owned": "Choisir",
      "material.status.buy": "Acheter et choisir {price}",
      "material.status.need": "Manque {price}",
      "skin.uploadButton": "Importer votre skin",
      "skin.uploadHint": "Photos uniquement. Cout : {price} pieces.",
      "skin.replaceHint": "Importer une nouvelle photo pour {price} pieces",
      "skin.photoOnly": "Seules les photos sont autorisees : JPG, PNG, WEBP, GIF ou BMP.",
      "skin.processing": "Preparation du skin...",
      "toast.coins": "Pièces",
      "toast.coinsEarned": "+{amount} pièces pour {score} points",
      "toast.goldenBlock": "Bloc doré",
      "toast.goldenBlockReward": "+{amount} pièces pour le bonus de juillet",
      "toast.skinUploaded": "Skin importe et selectionne",
      "toast.photoOnly": "Photo requise",
      "toast.skinUploadFailed": "Impossible de charger la photo",
      "toast.materialBought": "Matériau acheté et sélectionné",
      "toast.materialSelected": "Matériau sélectionné",
      "toast.notEnoughCoins": "Pas assez de pièces",
      "material.neon.name": "Néon",
      "material.neon.detail": "Éclat lumineux classique",
      "material.glass.name": "Verre",
      "material.glass.detail": "Blocs translucides avec reflets",
      "material.metal.name": "Métal",
      "material.metal.detail": "Brillance froide et texture lourde",
      "material.crystal.name": "Cristal",
      "material.crystal.detail": "Facettes nettes et scintillement",
      "material.magma.name": "Magma",
      "material.magma.detail": "Lave chaude et fissures de feu",
      "material.galaxy.name": "Galaxie",
      "material.galaxy.detail": "Espace sombre avec éclat étoilé",
      "material.custom.name": "Skin photo",
      "material.custom.detail": "Votre photo sur les blocs",
      "difficulty.easy.label": "Facile",
      "difficulty.easy.hint": "Pièces plus petites et rythme doux",
      "difficulty.normal.label": "Normal",
      "difficulty.normal.hint": "Pièces et score équilibrés",
      "difficulty.hard.label": "Difficile",
      "difficulty.hard.hint": "Grosses pièces, plus de risque et de récompenses",
      "stats.eyebrow": "Statistiques",
      "stats.title": "Votre progression",
      "stats.close": "Fermer les statistiques",
      "stats.highScore": "Meilleur score",
      "stats.gamesPlayed": "Parties jouées",
      "stats.blocksPlaced": "Pièces placées",
      "stats.linesCleared": "Lignes effacées",
      "achievements.eyebrow": "Succès",
      "achievements.title": "Objectifs",
      "achievements.close": "Fermer les succès",
      "achievements.unlocked": "Débloqué {date}",
      "daily.eyebrow": "Récompense quotidienne",
      "daily.ready": "Bonus prêt",
      "daily.claimed": "Déjà reçu",
      "daily.boost": "bonus de score",
      "daily.streak": "Série",
      "daily.banked": "En réserve",
      "daily.claim": "Recevoir",
      "daily.claimedButton": "Reçu",
      "status.ready": "Prêt",
      "status.newGame": "Nouvelle partie",
      "status.paused": "Pause",
      "status.go": "C'est parti",
      "status.blocksReady": "Pièces prêtes",
      "status.gameOver": "Fin de partie",
      "status.dailyBonus": "Bonus quotidien",
      "toast.difficulty": "Difficulté",
      "toast.language": "Langue",
      "toast.achievement": "Succès",
      "toast.dailyReward": "Récompense quotidienne",
      "toast.dailyBanked": "+{amount} en réserve",
      "toast.event": "Événement de juillet",
      "achievement.first_block.title": "Premier placement",
      "achievement.first_block.detail": "Placez 1 pièce",
      "achievement.block_50.title": "Main sûre",
      "achievement.block_50.detail": "Placez 50 pièces",
      "achievement.line_10.title": "Briseur de lignes",
      "achievement.line_10.detail": "Effacez 10 lignes",
      "achievement.line_100.title": "Maître de la grille",
      "achievement.line_100.detail": "Effacez 100 lignes",
      "achievement.score_1000.title": "Course lumineuse",
      "achievement.score_1000.detail": "Atteignez un record de 1 000",
      "achievement.score_5000.title": "Légende néon",
      "achievement.score_5000.detail": "Atteignez un record de 5 000",
      "achievement.combo_3.title": "Triple effacement",
      "achievement.combo_3.detail": "Effacez 3 lignes d'un coup",
      "achievement.daily_3.title": "Étincelle quotidienne",
      "achievement.daily_3.detail": "Obtenez une série de 3 jours",
      "achievement.games_10.title": "Habitué",
      "achievement.games_10.detail": "Jouez 10 parties"
    },
    pt: {
      "app.title": "Glow Blocks - jogo offline",
      "top.menu": "Menu",
      "top.pause": "Pausar",
      "top.resume": "Continuar",
      "top.restart": "Reiniciar",
      "top.soundOn": "Som",
      "top.soundOff": "Mudo",
      "score.current": "Pontos",
      "score.best": "Recorde",
      "score.mode": "Modo",
      "score.coins": "Moedas",
      "score.piece": "Peça",
      "score.bonus": "Bônus",
      "score.row": "Linha",
      "score.column": "Coluna",
      "score.combo": "Combo x{count}",
      "common.close": "Fechar",
      "common.mainMenu": "Menu principal",
      "board.stageLabel": "Tabuleiro",
      "board.gridLabel": "Tabuleiro 8 por 8",
      "board.pieceDockLabel": "Peças disponíveis",
      "menu.eyebrow": "Quebra-cabeça offline",
      "menu.best": "Recorde",
      "menu.streak": "Sequência",
      "menu.play": "Jogar",
      "menu.clicker": "Modo de cliques",
      "menu.dailyReady": "Recompensa diária",
      "menu.dailyClaimed": "Recompensa recebida",
      "menu.achievements": "Conquistas",
      "menu.stats": "Estatísticas",
      "menu.updates": "Atualizações",
      "menu.event": "Evento de julho",
      "menu.eventReady": "Evento: recompensa pronta",
      "menu.shop": "Loja",
      "menu.leaderboard": "Tops",
      "menu.settings": "Configurações",
      "pause.eyebrow": "Pausado",
      "pause.title": "Pausa rápida",
      "pause.resume": "Continuar",
      "gameOver.eyebrow": "Fim de jogo",
      "gameOver.lines": "Linhas",
      "updates.eyebrow": "Atualizações",
      "updates.title": "Última atualização",
      "updates.close": "Fechar atualizações",
      "updates.statusSoon": "A próxima atualização chega em breve",
      "updates.statusReleased": "A atualização já está disponível",
      "updates.timerSoon": "Faltam {time}",
      "updates.timerReleased": "Lançada em 30 de novembro de 2026",
      "updates.dateLabel": "Data",
      "updates.dateValue": "30 de novembro de 2026",
      "updates.noteLabel": "Novidades incluídas",
      "updates.note": "Evento de inverno, neve e decoração festiva; três visuais comemorativos por 1.000, 2.000 e 5.000 moedas; calendário de recompensas diárias com sequência crescente até 1º de janeiro. O calendário fecha automaticamente após resgatar a recompensa.",
      "leaderboard.eyebrow": "Tops",
      "leaderboard.title": "Melhores pontuações",
      "leaderboard.close": "Fechar tops",
      "leaderboard.name": "Nome do jogador",
      "leaderboard.nameHint": "Este nome sera salvo no top depois da partida.",
      "leaderboard.empty": "Ainda nao ha jogadores reais no top",
      "leaderboard.locked": "Os tops abrem em 5 de julho de 2026",
      "leaderboard.tabReal": "Sem bots",
      "leaderboard.tabBots": "Com bots",
      "leaderboard.player": "Jogador",
      "leaderboard.bot": "Bot",
      "leaderboard.you": "Voce esta aqui",
      "leaderboard.developer": "Desenvolvedor",
      "developer.eyebrow": "Modo desenvolvedor",
      "developer.loginTitle": "Entrada do desenvolvedor",
      "developer.codeLabel": "Codigo de acesso",
      "developer.codeHint": "O codigo e digitado uma vez e salvo no navegador.",
      "developer.unlock": "Entrar",
      "developer.title": "Configuracoes do desenvolvedor",
      "developer.close": "Fechar desenvolvedor",
      "developer.score": "Pontuacao",
      "developer.highScore": "Recorde",
      "developer.coins": "Moedas",
      "developer.material": "Material",
      "developer.apply": "Aplicar",
      "developer.unlockMaterials": "Abrir materiais",
      "developer.clearBoard": "Limpar tabuleiro",
      "developer.newPieces": "Novas pecas",
      "developer.goldBlock": "Bloco dourado",
      "developer.openTops": "Abrir tops agora",
      "developer.openTopsHint": "Mostra o botao dos tops antes de 5 de julho.",
      "developer.freeShop": "Loja gratis",
      "developer.freeShopHint": "Materiais podem ser comprados sem moedas.",
      "event.eyebrow": "Evento de julho",
      "event.title": "Arrancada de julho",
      "event.close": "Fechar evento",
      "event.goalTitle": "Metas do evento",
      "event.progressTitle": "Progresso total",
      "event.goalText": "Faça pontos de 1 de julho a 1 de agosto e receba moedas por cada meta.",
      "event.statusSoon": "Começa em 1 de julho",
      "event.statusActive": "Evento ativo",
      "event.statusEnded": "Evento encerrado",
      "event.timerStarts": "Começa em {time}",
      "event.timerEnds": "Termina em {time}",
      "event.timerEnded": "Terminou em 1 de agosto",
      "event.claimAll": "Receber recompensas prontas",
      "event.noRewards": "Nenhuma recompensa pronta",
      "event.claim": "Receber",
      "event.claimed": "Recebido",
      "event.locked": "Faltam {score}",
      "event.reward": "+{amount} moedas",
      "event.goalReached": "Meta de {score} pontos alcançada",
      "event.rewardToast": "+{amount} moedas do evento",
      "shop.eyebrow": "Loja",
      "shop.title": "Materiais e skins",
      "shop.close": "Fechar loja",
      "settings.eyebrow": "Configurações",
      "settings.title": "Configuração do jogo",
      "settings.close": "Fechar configurações",
      "settings.difficulty": "Dificuldade",
      "settings.language": "Idioma",
      "settings.languageHint": "Russo é o idioma padrão",
      "settings.sound": "Som",
      "settings.soundOnHint": "Efeitos ativados",
      "settings.soundOffHint": "Efeitos desativados",
      "settings.materials": "Material dos blocos",
      "settings.materialHint": "Ganhe 500 moedas a cada 10.000 pontos. Um novo material substitui o estilo ativo.",
      "wallet.balance": "Saldo",
      "material.status.selected": "Selecionado",
      "material.status.owned": "Selecionar",
      "material.status.buy": "Comprar e selecionar {price}",
      "material.status.need": "Faltam {price}",
      "skin.uploadButton": "Enviar sua skin",
      "skin.uploadHint": "Somente fotos. Custa {price} moedas.",
      "skin.replaceHint": "Enviar nova foto por {price} moedas",
      "skin.photoOnly": "Somente fotos sao permitidas: JPG, PNG, WEBP, GIF ou BMP.",
      "skin.processing": "Preparando skin...",
      "toast.coins": "Moedas",
      "toast.coinsEarned": "+{amount} moedas por {score} pontos",
      "toast.goldenBlock": "Bloco dourado",
      "toast.goldenBlockReward": "+{amount} moedas pelo bônus de julho",
      "toast.skinUploaded": "Skin enviada e selecionada",
      "toast.photoOnly": "Foto necessaria",
      "toast.skinUploadFailed": "Nao foi possivel carregar a foto",
      "toast.materialBought": "Material comprado e selecionado",
      "toast.materialSelected": "Material selecionado",
      "toast.notEnoughCoins": "Moedas insuficientes",
      "material.neon.name": "Neon",
      "material.neon.detail": "Brilho clássico intenso",
      "material.glass.name": "Vidro",
      "material.glass.detail": "Blocos translúcidos com reflexos",
      "material.metal.name": "Metal",
      "material.metal.detail": "Brilho frio e textura pesada",
      "material.crystal.name": "Cristal",
      "material.crystal.detail": "Facetas marcadas e brilho",
      "material.magma.name": "Magma",
      "material.magma.detail": "Lava quente e rachaduras de fogo",
      "material.galaxy.name": "Galáxia",
      "material.galaxy.detail": "Espaço escuro com brilho estelar",
      "material.custom.name": "Skin de foto",
      "material.custom.detail": "Sua foto nos blocos",
      "difficulty.easy.label": "Fácil",
      "difficulty.easy.hint": "Peças menores e ritmo suave",
      "difficulty.normal.label": "Normal",
      "difficulty.normal.hint": "Peças e pontuação equilibradas",
      "difficulty.hard.label": "Difícil",
      "difficulty.hard.hint": "Peças maiores, mais risco e recompensas",
      "stats.eyebrow": "Estatísticas",
      "stats.title": "Seu progresso",
      "stats.close": "Fechar estatísticas",
      "stats.highScore": "Melhor pontuação",
      "stats.gamesPlayed": "Jogos jogados",
      "stats.blocksPlaced": "Peças colocadas",
      "stats.linesCleared": "Linhas limpas",
      "achievements.eyebrow": "Conquistas",
      "achievements.title": "Metas",
      "achievements.close": "Fechar conquistas",
      "achievements.unlocked": "Desbloqueado {date}",
      "daily.eyebrow": "Recompensa diária",
      "daily.ready": "Bônus pronto",
      "daily.claimed": "Recebido hoje",
      "daily.boost": "bônus de pontos",
      "daily.streak": "Sequência",
      "daily.banked": "Guardado",
      "daily.claim": "Receber",
      "daily.claimedButton": "Recebido",
      "status.ready": "Pronto",
      "status.newGame": "Novo jogo",
      "status.paused": "Pausado",
      "status.go": "Vamos",
      "status.blocksReady": "Peças prontas",
      "status.gameOver": "Fim de jogo",
      "status.dailyBonus": "Bônus diário",
      "toast.difficulty": "Dificuldade",
      "toast.language": "Idioma",
      "toast.achievement": "Conquista",
      "toast.dailyReward": "Recompensa diária",
      "toast.dailyBanked": "+{amount} guardado",
      "toast.event": "Evento de julho",
      "achievement.first_block.title": "Primeira peça",
      "achievement.first_block.detail": "Coloque 1 peça",
      "achievement.block_50.title": "Mãos firmes",
      "achievement.block_50.detail": "Coloque 50 peças",
      "achievement.line_10.title": "Quebra-linhas",
      "achievement.line_10.detail": "Limpe 10 linhas",
      "achievement.line_100.title": "Mestre da grade",
      "achievement.line_100.detail": "Limpe 100 linhas",
      "achievement.score_1000.title": "Corrida brilhante",
      "achievement.score_1000.detail": "Alcance um recorde de 1.000",
      "achievement.score_5000.title": "Lenda neon",
      "achievement.score_5000.detail": "Alcance um recorde de 5.000",
      "achievement.combo_3.title": "Limpeza tripla",
      "achievement.combo_3.detail": "Limpe 3 linhas de uma vez",
      "achievement.daily_3.title": "Faísca diária",
      "achievement.daily_3.detail": "Faça uma sequência de 3 dias",
      "achievement.games_10.title": "Frequente",
      "achievement.games_10.detail": "Jogue 10 partidas"
    },
    de: {
      "app.title": "Glow Blocks - Offline-Spiel",
      "top.menu": "Menü",
      "top.pause": "Pause",
      "top.resume": "Weiter",
      "top.restart": "Neustart",
      "top.soundOn": "Ton",
      "top.soundOff": "Stumm",
      "score.current": "Punkte",
      "score.best": "Bestwert",
      "score.mode": "Modus",
      "score.coins": "Münzen",
      "score.piece": "Teil",
      "score.bonus": "Bonus",
      "score.row": "Reihe",
      "score.column": "Spalte",
      "score.combo": "Combo x{count}",
      "common.close": "Schließen",
      "common.mainMenu": "Hauptmenü",
      "board.stageLabel": "Spielfeld",
      "board.gridLabel": "8 mal 8 Spielfeld",
      "board.pieceDockLabel": "Verfügbare Teile",
      "menu.eyebrow": "Offline-Puzzle",
      "menu.best": "Bestwert",
      "menu.streak": "Serie",
      "menu.play": "Spielen",
      "menu.clicker": "Klickmodus",
      "menu.dailyReady": "Tägliche Belohnung",
      "menu.dailyClaimed": "Belohnung erhalten",
      "menu.achievements": "Erfolge",
      "menu.stats": "Statistik",
      "menu.updates": "Updates",
      "menu.event": "Juli-Event",
      "menu.eventReady": "Event: Belohnung bereit",
      "menu.shop": "Shop",
      "menu.leaderboard": "Topliste",
      "menu.settings": "Einstellungen",
      "pause.eyebrow": "Pausiert",
      "pause.title": "Kurze Pause",
      "pause.resume": "Weiter",
      "gameOver.eyebrow": "Spiel vorbei",
      "gameOver.lines": "Linien",
      "updates.eyebrow": "Updates",
      "updates.title": "Letztes Update",
      "updates.close": "Updates schließen",
      "updates.statusSoon": "Das nächste Update kommt bald",
      "updates.statusReleased": "Das Update ist verfügbar",
      "updates.timerSoon": "Noch {time}",
      "updates.timerReleased": "Veröffentlicht am 30. November 2026",
      "updates.dateLabel": "Datum",
      "updates.dateValue": "30. November 2026",
      "updates.noteLabel": "Enthaltene Neuerungen",
      "updates.note": "Winter-Event, Schnee und festliche Dekoration; drei Festtags-Skins für 1.000, 2.000 und 5.000 Münzen; täglicher Belohnungskalender mit wachsender Serie bis zum 1. Januar. Nach dem Abholen der Belohnung schließt sich der Kalender automatisch.",
      "leaderboard.eyebrow": "Topliste",
      "leaderboard.title": "Beste Punkte",
      "leaderboard.close": "Topliste schliessen",
      "leaderboard.name": "Spielername",
      "leaderboard.nameHint": "Dieser Name wird nach dem Spiel in der Topliste gespeichert.",
      "leaderboard.empty": "Noch keine echten Spieler in der Topliste",
      "leaderboard.locked": "Die Topliste öffnet am 5. Juli 2026",
      "leaderboard.tabReal": "Ohne Bots",
      "leaderboard.tabBots": "Mit Bots",
      "leaderboard.player": "Spieler",
      "leaderboard.bot": "Bot",
      "leaderboard.you": "Du bist hier",
      "leaderboard.developer": "Entwickler",
      "developer.eyebrow": "Entwicklermodus",
      "developer.loginTitle": "Entwickler-Login",
      "developer.codeLabel": "Zugangscode",
      "developer.codeHint": "Der Code wird einmal eingegeben und im Browser gespeichert.",
      "developer.unlock": "Eintreten",
      "developer.title": "Entwickler-Einstellungen",
      "developer.close": "Entwickler schliessen",
      "developer.score": "Punkte",
      "developer.highScore": "Rekord",
      "developer.coins": "Munzen",
      "developer.material": "Material",
      "developer.apply": "Anwenden",
      "developer.unlockMaterials": "Materialien freischalten",
      "developer.clearBoard": "Feld leeren",
      "developer.newPieces": "Neue Figuren",
      "developer.goldBlock": "Goldblock",
      "developer.openTops": "Topliste jetzt offnen",
      "developer.openTopsHint": "Zeigt den Toplisten-Button vor dem 5. Juli.",
      "developer.freeShop": "Gratis-Shop",
      "developer.freeShopHint": "Materialien werden ohne Munzen gekauft.",
      "event.eyebrow": "Juli-Event",
      "event.title": "Juli-Rush",
      "event.close": "Event schließen",
      "event.goalTitle": "Eventziele",
      "event.progressTitle": "Gesamtfortschritt",
      "event.goalText": "Sammle vom 1. Juli bis 1. August Punkte und hole Münzen für jedes Ziel.",
      "event.statusSoon": "Startet am 1. Juli",
      "event.statusActive": "Event aktiv",
      "event.statusEnded": "Event beendet",
      "event.timerStarts": "Start in {time}",
      "event.timerEnds": "Endet in {time}",
      "event.timerEnded": "Beendet am 1. August",
      "event.claimAll": "Bereite Belohnungen holen",
      "event.noRewards": "Keine Belohnungen bereit",
      "event.claim": "Holen",
      "event.claimed": "Erhalten",
      "event.locked": "Braucht {score}",
      "event.reward": "+{amount} Münzen",
      "event.goalReached": "{score}-Punkte-Ziel erreicht",
      "event.rewardToast": "+{amount} Event-Münzen",
      "shop.eyebrow": "Shop",
      "shop.title": "Materialien und Skins",
      "shop.close": "Shop schließen",
      "settings.eyebrow": "Einstellungen",
      "settings.title": "Spieloptionen",
      "settings.close": "Einstellungen schließen",
      "settings.difficulty": "Schwierigkeit",
      "settings.language": "Sprache",
      "settings.languageHint": "Russisch ist die Standardsprache",
      "settings.sound": "Ton",
      "settings.soundOnHint": "Effekte aktiviert",
      "settings.soundOffHint": "Effekte stumm",
      "settings.materials": "Blockmaterial",
      "settings.materialHint": "Erhalte 500 Münzen für je 10.000 Punkte. Ein neues Material ersetzt sofort den aktiven Stil.",
      "wallet.balance": "Guthaben",
      "material.status.selected": "Ausgewählt",
      "material.status.owned": "Auswählen",
      "material.status.buy": "Kaufen und auswählen {price}",
      "material.status.need": "Fehlen {price}",
      "skin.uploadButton": "Eigenen Skin hochladen",
      "skin.uploadHint": "Nur Fotos. Kostet {price} Muenzen.",
      "skin.replaceHint": "Neues Foto fuer {price} Muenzen hochladen",
      "skin.photoOnly": "Nur Fotos sind erlaubt: JPG, PNG, WEBP, GIF oder BMP.",
      "skin.processing": "Skin wird vorbereitet...",
      "toast.coins": "Münzen",
      "toast.coinsEarned": "+{amount} Münzen für {score} Punkte",
      "toast.goldenBlock": "Goldener Block",
      "toast.goldenBlockReward": "+{amount} Münzen für den Juli-Bonus",
      "toast.skinUploaded": "Skin hochgeladen und ausgewaehlt",
      "toast.photoOnly": "Foto erforderlich",
      "toast.skinUploadFailed": "Foto konnte nicht geladen werden",
      "toast.materialBought": "Material gekauft und ausgewählt",
      "toast.materialSelected": "Material ausgewählt",
      "toast.notEnoughCoins": "Nicht genug Münzen",
      "material.neon.name": "Neon",
      "material.neon.detail": "Klassisches helles Leuchten",
      "material.glass.name": "Glas",
      "material.glass.detail": "Durchscheinende Blöcke mit Glanz",
      "material.metal.name": "Metall",
      "material.metal.detail": "Kühler Glanz und schwere Textur",
      "material.crystal.name": "Kristall",
      "material.crystal.detail": "Scharfe Facetten und Funkeln",
      "material.magma.name": "Magma",
      "material.magma.detail": "Heiße Lava und feurige Risse",
      "material.galaxy.name": "Galaxie",
      "material.galaxy.detail": "Dunkler Weltraum mit Sternenglanz",
      "material.custom.name": "Eigener Foto-Skin",
      "material.custom.detail": "Dein Foto auf den Bloecken",
      "difficulty.easy.label": "Leicht",
      "difficulty.easy.hint": "Kleinere Teile und ruhigeres Tempo",
      "difficulty.normal.label": "Normal",
      "difficulty.normal.hint": "Ausgewogene Teile und Punkte",
      "difficulty.hard.label": "Schwer",
      "difficulty.hard.hint": "Größere Teile, mehr Risiko und Belohnung",
      "stats.eyebrow": "Statistik",
      "stats.title": "Dein Fortschritt",
      "stats.close": "Statistik schließen",
      "stats.highScore": "Bester Punktestand",
      "stats.gamesPlayed": "Gespielte Spiele",
      "stats.blocksPlaced": "Gesetzte Teile",
      "stats.linesCleared": "Gelöschte Linien",
      "achievements.eyebrow": "Erfolge",
      "achievements.title": "Meilensteine",
      "achievements.close": "Erfolge schließen",
      "achievements.unlocked": "Freigeschaltet {date}",
      "daily.eyebrow": "Tägliche Belohnung",
      "daily.ready": "Bonus bereit",
      "daily.claimed": "Heute erhalten",
      "daily.boost": "Punktebonus",
      "daily.streak": "Serie",
      "daily.banked": "Gespart",
      "daily.claim": "Abholen",
      "daily.claimedButton": "Erhalten",
      "status.ready": "Bereit",
      "status.newGame": "Neues Spiel",
      "status.paused": "Pausiert",
      "status.go": "Los",
      "status.blocksReady": "Teile bereit",
      "status.gameOver": "Spiel vorbei",
      "status.dailyBonus": "Tagesbonus",
      "toast.difficulty": "Schwierigkeit",
      "toast.language": "Sprache",
      "toast.achievement": "Erfolg",
      "toast.dailyReward": "Tägliche Belohnung",
      "toast.dailyBanked": "+{amount} gespart",
      "toast.event": "Juli-Event",
      "achievement.first_block.title": "Erster Zug",
      "achievement.first_block.detail": "Setze 1 Teil",
      "achievement.block_50.title": "Ruhige Hand",
      "achievement.block_50.detail": "Setze 50 Teile",
      "achievement.line_10.title": "Linienbrecher",
      "achievement.line_10.detail": "Lösche 10 Linien",
      "achievement.line_100.title": "Rastermeister",
      "achievement.line_100.detail": "Lösche 100 Linien",
      "achievement.score_1000.title": "Leuchtlauf",
      "achievement.score_1000.detail": "Erreiche einen Bestwert von 1.000",
      "achievement.score_5000.title": "Neonlegende",
      "achievement.score_5000.detail": "Erreiche einen Bestwert von 5.000",
      "achievement.combo_3.title": "Dreifach gelöscht",
      "achievement.combo_3.detail": "Lösche 3 Linien auf einmal",
      "achievement.daily_3.title": "Täglicher Funke",
      "achievement.daily_3.detail": "Erreiche eine 3-Tage-Serie",
      "achievement.games_10.title": "Stammspieler",
      "achievement.games_10.detail": "Spiele 10 Partien"
    },
    it: {
      "app.title": "Glow Blocks - gioco offline",
      "top.menu": "Menu",
      "top.pause": "Pausa",
      "top.resume": "Riprendi",
      "top.restart": "Ricomincia",
      "top.soundOn": "Audio",
      "top.soundOff": "Muto",
      "score.current": "Punti",
      "score.best": "Record",
      "score.mode": "Modalità",
      "score.coins": "Monete",
      "score.piece": "Pezzo",
      "score.bonus": "Bonus",
      "score.row": "Riga",
      "score.column": "Colonna",
      "score.combo": "Combo x{count}",
      "common.close": "Chiudi",
      "common.mainMenu": "Menu principale",
      "board.stageLabel": "Griglia di gioco",
      "board.gridLabel": "Griglia 8 per 8",
      "board.pieceDockLabel": "Pezzi disponibili",
      "menu.eyebrow": "Puzzle offline",
      "menu.best": "Record",
      "menu.streak": "Serie",
      "menu.play": "Gioca",
      "menu.clicker": "Modalita clic",
      "menu.dailyReady": "Ricompensa giornaliera",
      "menu.dailyClaimed": "Ricompensa ottenuta",
      "menu.achievements": "Obiettivi",
      "menu.stats": "Statistiche",
      "menu.updates": "Aggiornamenti",
      "menu.event": "Evento di luglio",
      "menu.eventReady": "Evento: premio pronto",
      "menu.shop": "Negozio",
      "menu.leaderboard": "Top",
      "menu.settings": "Impostazioni",
      "pause.eyebrow": "Pausa",
      "pause.title": "Pausa breve",
      "pause.resume": "Riprendi",
      "gameOver.eyebrow": "Fine partita",
      "gameOver.lines": "Linee",
      "updates.eyebrow": "Aggiornamenti",
      "updates.title": "Ultimo aggiornamento",
      "updates.close": "Chiudi aggiornamenti",
      "updates.statusSoon": "Il prossimo aggiornamento arriva presto",
      "updates.statusReleased": "Aggiornamento disponibile",
      "updates.timerSoon": "Mancano {time}",
      "updates.timerReleased": "Rilasciato il 30 novembre 2026",
      "updates.dateLabel": "Data",
      "updates.dateValue": "30 novembre 2026",
      "updates.noteLabel": "Novità incluse",
      "updates.note": "Evento invernale, neve e decorazioni festive; tre skin natalizie da 1.000, 2.000 e 5.000 monete; calendario delle ricompense giornaliere con serie crescente fino al 1° gennaio. Il calendario si chiude automaticamente dopo aver riscosso la ricompensa.",
      "leaderboard.eyebrow": "Top",
      "leaderboard.title": "Migliori punteggi",
      "leaderboard.close": "Chiudi top",
      "leaderboard.name": "Nome giocatore",
      "leaderboard.nameHint": "Questo nome viene salvato nella top dopo una partita.",
      "leaderboard.empty": "Ancora nessun giocatore reale nella top",
      "leaderboard.locked": "Le top aprono il 5 luglio 2026",
      "leaderboard.tabReal": "Senza bot",
      "leaderboard.tabBots": "Con bot",
      "leaderboard.player": "Giocatore",
      "leaderboard.bot": "Bot",
      "leaderboard.you": "Sei qui",
      "leaderboard.developer": "Sviluppatore",
      "developer.eyebrow": "Modalita sviluppatore",
      "developer.loginTitle": "Accesso sviluppatore",
      "developer.codeLabel": "Codice di accesso",
      "developer.codeHint": "Il codice si inserisce una volta e resta nel browser.",
      "developer.unlock": "Entra",
      "developer.title": "Impostazioni sviluppatore",
      "developer.close": "Chiudi sviluppatore",
      "developer.score": "Punteggio",
      "developer.highScore": "Record",
      "developer.coins": "Monete",
      "developer.material": "Materiale",
      "developer.apply": "Applica",
      "developer.unlockMaterials": "Sblocca materiali",
      "developer.clearBoard": "Pulisci campo",
      "developer.newPieces": "Nuovi pezzi",
      "developer.goldBlock": "Blocco dorato",
      "developer.openTops": "Apri top ora",
      "developer.openTopsHint": "Mostra il pulsante top prima del 5 luglio.",
      "developer.freeShop": "Negozio gratis",
      "developer.freeShopHint": "I materiali si comprano senza monete.",
      "event.eyebrow": "Evento di luglio",
      "event.title": "Scatto di luglio",
      "event.close": "Chiudi evento",
      "event.goalTitle": "Obiettivi evento",
      "event.progressTitle": "Progresso totale",
      "event.goalText": "Ottieni punti dal 1 luglio al 1 agosto e ricevi monete per ogni obiettivo.",
      "event.statusSoon": "Inizia il 1 luglio",
      "event.statusActive": "Evento attivo",
      "event.statusEnded": "Evento terminato",
      "event.timerStarts": "Inizia tra {time}",
      "event.timerEnds": "Finisce tra {time}",
      "event.timerEnded": "Terminato il 1 agosto",
      "event.claimAll": "Ottieni premi disponibili",
      "event.noRewards": "Nessun premio pronto",
      "event.claim": "Ottieni",
      "event.claimed": "Ottenuto",
      "event.locked": "Servono {score}",
      "event.reward": "+{amount} monete",
      "event.goalReached": "Obiettivo {score} punti raggiunto",
      "event.rewardToast": "+{amount} monete evento",
      "shop.eyebrow": "Negozio",
      "shop.title": "Materiali e skin",
      "shop.close": "Chiudi negozio",
      "settings.eyebrow": "Impostazioni",
      "settings.title": "Configurazione",
      "settings.close": "Chiudi impostazioni",
      "settings.difficulty": "Difficoltà",
      "settings.language": "Lingua",
      "settings.languageHint": "Il russo è la lingua predefinita",
      "settings.sound": "Audio",
      "settings.soundOnHint": "Effetti attivati",
      "settings.soundOffHint": "Effetti disattivati",
      "settings.materials": "Materiale dei blocchi",
      "settings.materialHint": "Ottieni 500 monete ogni 10.000 punti. Un nuovo materiale sostituisce subito lo stile attivo.",
      "wallet.balance": "Saldo",
      "material.status.selected": "Selezionato",
      "material.status.owned": "Seleziona",
      "material.status.buy": "Compra e seleziona {price}",
      "material.status.need": "Servono {price}",
      "skin.uploadButton": "Carica la tua skin",
      "skin.uploadHint": "Solo foto. Costa {price} monete.",
      "skin.replaceHint": "Carica una nuova foto per {price} monete",
      "skin.photoOnly": "Sono consentite solo foto: JPG, PNG, WEBP, GIF o BMP.",
      "skin.processing": "Preparazione skin...",
      "toast.coins": "Monete",
      "toast.coinsEarned": "+{amount} monete per {score} punti",
      "toast.goldenBlock": "Blocco dorato",
      "toast.goldenBlockReward": "+{amount} monete per il bonus di luglio",
      "toast.skinUploaded": "Skin caricata e selezionata",
      "toast.photoOnly": "Serve una foto",
      "toast.skinUploadFailed": "Impossibile caricare la foto",
      "toast.materialBought": "Materiale comprato e selezionato",
      "toast.materialSelected": "Materiale selezionato",
      "toast.notEnoughCoins": "Monete insufficienti",
      "material.neon.name": "Neon",
      "material.neon.detail": "Classico bagliore brillante",
      "material.glass.name": "Vetro",
      "material.glass.detail": "Blocchi traslucidi con riflessi",
      "material.metal.name": "Metallo",
      "material.metal.detail": "Lucentezza fredda e texture pesante",
      "material.crystal.name": "Cristallo",
      "material.crystal.detail": "Faccette nette e scintillio",
      "material.magma.name": "Magma",
      "material.magma.detail": "Lava calda e crepe di fuoco",
      "material.galaxy.name": "Galassia",
      "material.galaxy.detail": "Spazio scuro con bagliore stellare",
      "material.custom.name": "Skin foto",
      "material.custom.detail": "La tua foto sui blocchi",
      "difficulty.easy.label": "Facile",
      "difficulty.easy.hint": "Pezzi più piccoli e ritmo più morbido",
      "difficulty.normal.label": "Normale",
      "difficulty.normal.hint": "Pezzi e punteggio bilanciati",
      "difficulty.hard.label": "Difficile",
      "difficulty.hard.hint": "Pezzi grandi, più rischio e premi",
      "stats.eyebrow": "Statistiche",
      "stats.title": "I tuoi progressi",
      "stats.close": "Chiudi statistiche",
      "stats.highScore": "Miglior punteggio",
      "stats.gamesPlayed": "Partite giocate",
      "stats.blocksPlaced": "Pezzi posizionati",
      "stats.linesCleared": "Linee eliminate",
      "achievements.eyebrow": "Obiettivi",
      "achievements.title": "Traguardi",
      "achievements.close": "Chiudi obiettivi",
      "achievements.unlocked": "Sbloccato {date}",
      "daily.eyebrow": "Ricompensa giornaliera",
      "daily.ready": "Bonus pronto",
      "daily.claimed": "Ottenuto oggi",
      "daily.boost": "bonus punti",
      "daily.streak": "Serie",
      "daily.banked": "In riserva",
      "daily.claim": "Ottieni",
      "daily.claimedButton": "Ottenuto",
      "status.ready": "Pronto",
      "status.newGame": "Nuova partita",
      "status.paused": "Pausa",
      "status.go": "Vai",
      "status.blocksReady": "Pezzi pronti",
      "status.gameOver": "Fine partita",
      "status.dailyBonus": "Bonus giornaliero",
      "toast.difficulty": "Difficoltà",
      "toast.language": "Lingua",
      "toast.achievement": "Obiettivo",
      "toast.dailyReward": "Ricompensa giornaliera",
      "toast.dailyBanked": "+{amount} in riserva",
      "toast.event": "Evento di luglio",
      "achievement.first_block.title": "Prima mossa",
      "achievement.first_block.detail": "Posiziona 1 pezzo",
      "achievement.block_50.title": "Mano ferma",
      "achievement.block_50.detail": "Posiziona 50 pezzi",
      "achievement.line_10.title": "Rompi-linee",
      "achievement.line_10.detail": "Elimina 10 linee",
      "achievement.line_100.title": "Maestro della griglia",
      "achievement.line_100.detail": "Elimina 100 linee",
      "achievement.score_1000.title": "Corsa luminosa",
      "achievement.score_1000.detail": "Raggiungi un record di 1.000",
      "achievement.score_5000.title": "Leggenda neon",
      "achievement.score_5000.detail": "Raggiungi un record di 5.000",
      "achievement.combo_3.title": "Tripla pulizia",
      "achievement.combo_3.detail": "Elimina 3 linee in una volta",
      "achievement.daily_3.title": "Scintilla giornaliera",
      "achievement.daily_3.detail": "Ottieni una serie di 3 giorni",
      "achievement.games_10.title": "Abituale",
      "achievement.games_10.detail": "Gioca 10 partite"
    },
    uk: {
      "app.title": "Glow Blocks - офлайн гра",
      "top.menu": "Меню",
      "top.pause": "Пауза",
      "top.resume": "Продовжити",
      "top.restart": "Заново",
      "top.soundOn": "Звук",
      "top.soundOff": "Без звуку",
      "score.current": "Рахунок",
      "score.best": "Рекорд",
      "score.mode": "Режим",
      "score.coins": "Монети",
      "score.piece": "Фігура",
      "score.bonus": "Бонус",
      "score.row": "Рядок",
      "score.column": "Стовпець",
      "score.combo": "Комбо x{count}",
      "common.close": "Закрити",
      "common.mainMenu": "Головне меню",
      "board.stageLabel": "Ігрове поле",
      "board.gridLabel": "Ігрове поле 8 на 8",
      "board.pieceDockLabel": "Доступні фігури",
      "menu.eyebrow": "Офлайн головоломка",
      "menu.best": "Рекорд",
      "menu.streak": "Серія",
      "menu.play": "Грати",
      "menu.clicker": "Клік-режим",
      "menu.dailyReady": "Щоденна нагорода",
      "menu.dailyClaimed": "Нагороду отримано",
      "menu.achievements": "Досягнення",
      "menu.stats": "Статистика",
      "menu.updates": "Оновлення",
      "menu.event": "Подія липня",
      "menu.eventReady": "Подія: нагорода готова",
      "menu.shop": "Магазин",
      "menu.leaderboard": "Топи",
      "menu.settings": "Налаштування",
      "pause.eyebrow": "Пауза",
      "pause.title": "Перепочинок",
      "pause.resume": "Продовжити",
      "gameOver.eyebrow": "Кінець гри",
      "gameOver.lines": "Лінії",
      "updates.eyebrow": "Оновлення",
      "updates.title": "Останнє оновлення",
      "updates.close": "Закрити оновлення",
      "updates.statusSoon": "Наступне оновлення вже скоро",
      "updates.statusReleased": "Оновлення вже вийшло",
      "updates.timerSoon": "Залишилось {time}",
      "updates.timerReleased": "Вийшло 30 листопада 2026",
      "updates.dateLabel": "Дата",
      "updates.dateValue": "30 листопада 2026",
      "updates.noteLabel": "Що додано",
      "updates.note": "Зимова подія, сніг і новорічне оформлення; три святкові скіни за 1 000, 2 000 і 5 000 монет; календар щоденних нагород зі зростаючою серією до 1 січня. Після отримання нагороди календар закривається автоматично.",
      "leaderboard.eyebrow": "Топи",
      "leaderboard.title": "Найкращі рахунки",
      "leaderboard.close": "Закрити топи",
      "leaderboard.name": "Ім'я гравця",
      "leaderboard.nameHint": "Це ім'я буде записано в топ після гри.",
      "leaderboard.empty": "Поки немає справжніх гравців у топі",
      "leaderboard.locked": "Топи відкриються 5 липня 2026",
      "leaderboard.tabReal": "Без ботів",
      "leaderboard.tabBots": "З ботами",
      "leaderboard.player": "Гравець",
      "leaderboard.bot": "Бот",
      "leaderboard.you": "Ти тут",
      "leaderboard.developer": "Розробник",
      "developer.eyebrow": "Режим розробника",
      "developer.loginTitle": "Вхід розробника",
      "developer.codeLabel": "Код доступу",
      "developer.codeHint": "Код вводиться один раз і зберігається у браузері.",
      "developer.unlock": "Увійти",
      "developer.title": "Налаштування розробника",
      "developer.close": "Закрити розробника",
      "developer.score": "Рахунок",
      "developer.highScore": "Рекорд",
      "developer.coins": "Монети",
      "developer.material": "Матеріал",
      "developer.apply": "Застосувати",
      "developer.unlockMaterials": "Відкрити матеріали",
      "developer.clearBoard": "Очистити поле",
      "developer.newPieces": "Нові фігури",
      "developer.goldBlock": "Золотий блок",
      "developer.openTops": "Відкрити топи зараз",
      "developer.openTopsHint": "Показує кнопку топів до 5 липня.",
      "developer.freeShop": "Безкоштовний магазин",
      "developer.freeShopHint": "Матеріали купуються без монет.",
      "event.eyebrow": "Подія липня",
      "event.title": "Липневий ривок",
      "event.close": "Закрити подію",
      "event.goalTitle": "Цілі події",
      "event.progressTitle": "Загальний прогрес",
      "event.goalText": "Набирайте очки з 1 липня до 1 серпня й отримуйте монети за кожну ціль.",
      "event.statusSoon": "Почнеться 1 липня",
      "event.statusActive": "Подія активна",
      "event.statusEnded": "Подію завершено",
      "event.timerStarts": "До початку {time}",
      "event.timerEnds": "До кінця {time}",
      "event.timerEnded": "Завершилась 1 серпня",
      "event.claimAll": "Забрати доступні нагороди",
      "event.noRewards": "Немає готових нагород",
      "event.claim": "Забрати",
      "event.claimed": "Отримано",
      "event.locked": "Потрібно {score}",
      "event.reward": "+{amount} монет",
      "event.goalReached": "Ціль {score} очок досягнута",
      "event.rewardToast": "+{amount} монет за подію",
      "shop.eyebrow": "Магазин",
      "shop.title": "Матеріали та скіни",
      "shop.close": "Закрити магазин",
      "settings.eyebrow": "Налаштування",
      "settings.title": "Параметри гри",
      "settings.close": "Закрити налаштування",
      "settings.difficulty": "Складність",
      "settings.language": "Мова",
      "settings.languageHint": "Російська мова за замовчуванням",
      "settings.sound": "Звук",
      "settings.soundOnHint": "Ефекти увімкнено",
      "settings.soundOffHint": "Ефекти вимкнено",
      "settings.materials": "Матеріал блоків",
      "settings.materialHint": "Отримуйте 500 монет за кожні 10 000 очок. Новий матеріал одразу замінює активний стиль.",
      "wallet.balance": "Баланс",
      "material.status.selected": "Вибрано",
      "material.status.owned": "Вибрати",
      "material.status.buy": "Купити й вибрати {price}",
      "material.status.need": "Потрібно {price}",
      "skin.uploadButton": "Завантажити свій скін",
      "skin.uploadHint": "Тільки фото. Вартість {price} монет.",
      "skin.replaceHint": "Завантажити нове фото за {price} монет",
      "skin.photoOnly": "Можна завантажити тільки фото: JPG, PNG, WEBP, GIF або BMP.",
      "skin.processing": "Готуємо скін...",
      "toast.coins": "Монети",
      "toast.coinsEarned": "+{amount} монет за {score} очок",
      "toast.goldenBlock": "Золотий блок",
      "toast.goldenBlockReward": "+{amount} монет за липневий бонус",
      "toast.skinUploaded": "Скін завантажено й вибрано",
      "toast.photoOnly": "Потрібне фото",
      "toast.skinUploadFailed": "Не вдалося завантажити фото",
      "toast.materialBought": "Матеріал куплено й вибрано",
      "toast.materialSelected": "Матеріал вибрано",
      "toast.notEnoughCoins": "Не вистачає монет",
      "material.neon.name": "Неон",
      "material.neon.detail": "Класичне яскраве світіння",
      "material.glass.name": "Скло",
      "material.glass.detail": "Напівпрозорі блоки з відблисками",
      "material.metal.name": "Метал",
      "material.metal.detail": "Холодний блиск і важка фактура",
      "material.crystal.name": "Кристал",
      "material.crystal.detail": "Гострі грані та сяйво",
      "material.magma.name": "Магма",
      "material.magma.detail": "Гаряча лава та вогняні тріщини",
      "material.galaxy.name": "Галактика",
      "material.galaxy.detail": "Темний космос із зоряним світінням",
      "material.custom.name": "Свій фото-скін",
      "material.custom.detail": "Фото на кубиках",
      "difficulty.easy.label": "Легкий",
      "difficulty.easy.hint": "Менше великих фігур і м'якший темп",
      "difficulty.normal.label": "Нормальний",
      "difficulty.normal.hint": "Збалансовані фігури та очки",
      "difficulty.hard.label": "Складний",
      "difficulty.hard.hint": "Великі фігури, вищий ризик і нагороди",
      "stats.eyebrow": "Статистика",
      "stats.title": "Ваш прогрес",
      "stats.close": "Закрити статистику",
      "stats.highScore": "Найкращий рахунок",
      "stats.gamesPlayed": "Зіграно ігор",
      "stats.blocksPlaced": "Усього розміщено фігур",
      "stats.linesCleared": "Усього очищено ліній",
      "achievements.eyebrow": "Досягнення",
      "achievements.title": "Нагороди",
      "achievements.close": "Закрити досягнення",
      "achievements.unlocked": "Відкрито {date}",
      "daily.eyebrow": "Щоденна нагорода",
      "daily.ready": "Бонус готовий",
      "daily.claimed": "Сьогодні отримано",
      "daily.boost": "бонус до рахунку",
      "daily.streak": "Серія",
      "daily.banked": "У запасі",
      "daily.claim": "Забрати",
      "daily.claimedButton": "Отримано",
      "status.ready": "Готово",
      "status.newGame": "Нова гра",
      "status.paused": "Пауза",
      "status.go": "Вперед",
      "status.blocksReady": "Фігури готові",
      "status.gameOver": "Кінець гри",
      "status.dailyBonus": "Щоденний бонус",
      "toast.difficulty": "Складність",
      "toast.language": "Мова",
      "toast.achievement": "Досягнення",
      "toast.dailyReward": "Щоденна нагорода",
      "toast.dailyBanked": "+{amount} у запасі",
      "toast.event": "Подія липня",
      "achievement.first_block.title": "Перший хід",
      "achievement.first_block.detail": "Розмістіть 1 фігуру",
      "achievement.block_50.title": "Тверда рука",
      "achievement.block_50.detail": "Розмістіть 50 фігур",
      "achievement.line_10.title": "Ламач ліній",
      "achievement.line_10.detail": "Очистіть 10 ліній",
      "achievement.line_100.title": "Майстер сітки",
      "achievement.line_100.detail": "Очистіть 100 ліній",
      "achievement.score_1000.title": "Неоновий ривок",
      "achievement.score_1000.detail": "Досягніть рекорду 1 000",
      "achievement.score_5000.title": "Неонова легенда",
      "achievement.score_5000.detail": "Досягніть рекорду 5 000",
      "achievement.combo_3.title": "Потрійне очищення",
      "achievement.combo_3.detail": "Очистіть 3 лінії за хід",
      "achievement.daily_3.title": "Щоденна іскра",
      "achievement.daily_3.detail": "Зберіть серію 3 дні",
      "achievement.games_10.title": "Постійний гравець",
      "achievement.games_10.detail": "Зіграйте 10 ігор"
    }
  };

  const WINTER_TRANSLATIONS = {
    ru: {
      "menu.event": "Новогодний квест", "menu.eventReady": "Новый год: награда готова",
      "shop.title": "Материалы и новогодние скины", "event.eyebrow": "Зимнее событие",
      "event.title": "Новогодний квест", "event.goalTitle": "Новогодние цели",
      "event.goalText": "Набирай очки, выполняй цели и забирай праздничные монеты!",
      "event.statusSoon": "Событие скоро начнется", "event.statusActive": "Новогоднее событие идет",
      "event.statusEnded": "Событие завершено", "event.timerStarts": "До начала: {time}",
      "event.timerEnds": "До конца: {time}", "event.timerEnded": "Событие завершилось 1 января",
      "event.claimAll": "Забрать доступные награды", "event.noRewards": "Нет доступных наград",
      "event.claim": "Забрать", "event.claimed": "Получено", "event.locked": "Нужно {score} очков",
      "event.reward": "+{amount} монет", "event.goalReached": "Цель {score} очков достигнута!",
      "event.rewardToast": "+{amount} новогодних монет", "toast.event": "Новогодний квест",
      "material.winterSnow.name": "Снежинка", "material.winterSnow.detail": "Ледяной блок с узором снежинки",
      "material.winterCandy.name": "Карамельная трость", "material.winterCandy.detail": "Красно-белые полосы праздника",
      "material.winterAurora.name": "Северное сияние", "material.winterAurora.detail": "Переливы зимнего неба",
      "winterCalendar.eyebrow": "Новогодний календарь", "winterCalendar.title": "Календарь наград",
      "winterCalendar.subtitle": "Заходи каждый день подряд — награда будет расти.",
      "winterCalendar.streak": "Дней подряд", "winterCalendar.todayReward": "Награда сегодня",
      "winterCalendar.claim": "Забрать {amount} монет", "winterCalendar.claimed": "Получено сегодня",
      "winterCalendar.close": "Закрыть без награды",
      "winterCalendar.dayVisited": "Вход в игру: {date}", "winterCalendar.dayClaimed": "Награда получена: {date}"
    },
    en: {
      "menu.event": "New Year Quest", "menu.eventReady": "New Year: reward ready",
      "shop.title": "Materials & holiday skins", "event.eyebrow": "Winter event",
      "event.title": "New Year Quest", "event.goalTitle": "Holiday goals",
      "event.goalText": "Score points, complete goals, and collect festive coins!",
      "event.statusSoon": "Event starts soon", "event.statusActive": "Winter event is live",
      "event.statusEnded": "Event ended", "event.timerStarts": "Starts in {time}",
      "event.timerEnds": "Ends in {time}", "event.timerEnded": "Ended on January 1",
      "event.claimAll": "Claim available rewards", "event.noRewards": "No rewards available",
      "event.claim": "Claim", "event.claimed": "Claimed", "event.locked": "Need {score} points",
      "event.reward": "+{amount} coins", "event.goalReached": "The {score}-point goal is reached!",
      "event.rewardToast": "+{amount} holiday coins", "toast.event": "New Year Quest",
      "material.winterSnow.name": "Snowflake", "material.winterSnow.detail": "Icy blocks with snowflake patterns",
      "material.winterCandy.name": "Candy Cane", "material.winterCandy.detail": "Festive red and white stripes",
      "material.winterAurora.name": "Northern Lights", "material.winterAurora.detail": "Shimmering winter skies",
      "winterCalendar.eyebrow": "Holiday calendar", "winterCalendar.title": "Daily reward calendar",
      "winterCalendar.subtitle": "Visit every day in a row to increase your reward.",
      "winterCalendar.streak": "Days in a row", "winterCalendar.todayReward": "Today's reward",
      "winterCalendar.claim": "Claim {amount} coins", "winterCalendar.claimed": "Claimed today",
      "winterCalendar.close": "Close without claiming",
      "winterCalendar.dayVisited": "Game visit: {date}", "winterCalendar.dayClaimed": "Reward claimed: {date}"
    },
    es: {
      "menu.event": "Misión de Año Nuevo", "menu.eventReady": "Año Nuevo: premio listo",
      "shop.title": "Materiales y aspectos festivos", "event.eyebrow": "Evento de invierno",
      "event.title": "Misión de Año Nuevo", "event.goalTitle": "Objetivos festivos",
      "event.goalText": "Consigue puntos, completa objetivos y gana monedas festivas.",
      "event.statusSoon": "El evento empieza pronto", "event.statusActive": "Evento de invierno activo",
      "event.statusEnded": "Evento terminado", "event.timerStarts": "Empieza en {time}",
      "event.timerEnds": "Termina en {time}", "event.timerEnded": "Terminó el 1 de enero",
      "event.claimAll": "Reclamar premios disponibles", "event.noRewards": "No hay premios disponibles",
      "event.claim": "Reclamar", "event.claimed": "Recibido", "event.locked": "Necesitas {score} puntos",
      "event.reward": "+{amount} monedas", "event.goalReached": "¡Objetivo de {score} puntos alcanzado!",
      "event.rewardToast": "+{amount} monedas festivas", "toast.event": "Misión de Año Nuevo",
      "material.winterSnow.name": "Copo de nieve", "material.winterSnow.detail": "Bloques helados con copos de nieve",
      "material.winterCandy.name": "Bastón de caramelo", "material.winterCandy.detail": "Rayas festivas rojas y blancas",
      "material.winterAurora.name": "Aurora boreal", "material.winterAurora.detail": "Brillos del cielo invernal",
      "winterCalendar.eyebrow": "Calendario festivo", "winterCalendar.title": "Calendario de premios",
      "winterCalendar.subtitle": "Entra cada día seguido para aumentar tu recompensa.",
      "winterCalendar.streak": "Días seguidos", "winterCalendar.todayReward": "Premio de hoy",
      "winterCalendar.claim": "Reclamar {amount} monedas", "winterCalendar.claimed": "Recibido hoy",
      "winterCalendar.close": "Cerrar sin reclamar",
      "winterCalendar.dayVisited": "Entrada al juego: {date}", "winterCalendar.dayClaimed": "Premio recibido: {date}"
    },
    fr: {
      "menu.event": "Quête du Nouvel An", "menu.eventReady": "Nouvel An : récompense prête",
      "shop.title": "Matériaux et skins festifs", "event.eyebrow": "Événement d'hiver",
      "event.title": "Quête du Nouvel An", "event.goalTitle": "Défis festifs",
      "event.goalText": "Marquez des points, terminez les défis et gagnez des pièces festives !",
      "event.statusSoon": "L'événement commence bientôt", "event.statusActive": "Événement d'hiver en cours",
      "event.statusEnded": "Événement terminé", "event.timerStarts": "Début dans {time}",
      "event.timerEnds": "Fin dans {time}", "event.timerEnded": "Terminé le 1er janvier",
      "event.claimAll": "Récupérer les récompenses", "event.noRewards": "Aucune récompense disponible",
      "event.claim": "Récupérer", "event.claimed": "Reçu", "event.locked": "Il faut {score} points",
      "event.reward": "+{amount} pièces", "event.goalReached": "Objectif de {score} points atteint !",
      "event.rewardToast": "+{amount} pièces festives", "toast.event": "Quête du Nouvel An",
      "material.winterSnow.name": "Flocon", "material.winterSnow.detail": "Blocs glacés décorés de flocons",
      "material.winterCandy.name": "Sucre d'orge", "material.winterCandy.detail": "Rayures festives rouges et blanches",
      "material.winterAurora.name": "Aurore boréale", "material.winterAurora.detail": "Reflets du ciel d'hiver",
      "winterCalendar.eyebrow": "Calendrier festif", "winterCalendar.title": "Calendrier des récompenses",
      "winterCalendar.subtitle": "Revenez chaque jour pour augmenter votre récompense.",
      "winterCalendar.streak": "Jours d'affilée", "winterCalendar.todayReward": "Récompense du jour",
      "winterCalendar.claim": "Récupérer {amount} pièces", "winterCalendar.claimed": "Récupérée aujourd'hui",
      "winterCalendar.close": "Fermer sans récupérer",
      "winterCalendar.dayVisited": "Connexion au jeu : {date}", "winterCalendar.dayClaimed": "Récompense reçue : {date}"
    },
    pt: {
      "menu.event": "Missão de Ano Novo", "menu.eventReady": "Ano Novo: prêmio disponível",
      "shop.title": "Materiais e visuais festivos", "event.eyebrow": "Evento de inverno",
      "event.title": "Missão de Ano Novo", "event.goalTitle": "Metas festivas",
      "event.goalText": "Faça pontos, complete metas e ganhe moedas festivas!",
      "event.statusSoon": "O evento começa em breve", "event.statusActive": "Evento de inverno ativo",
      "event.statusEnded": "Evento encerrado", "event.timerStarts": "Começa em {time}",
      "event.timerEnds": "Termina em {time}", "event.timerEnded": "Terminou em 1º de janeiro",
      "event.claimAll": "Resgatar recompensas disponíveis", "event.noRewards": "Nenhuma recompensa disponível",
      "event.claim": "Resgatar", "event.claimed": "Recebido", "event.locked": "Precisa de {score} pontos",
      "event.reward": "+{amount} moedas", "event.goalReached": "Meta de {score} pontos alcançada!",
      "event.rewardToast": "+{amount} moedas festivas", "toast.event": "Missão de Ano Novo",
      "material.winterSnow.name": "Floco de neve", "material.winterSnow.detail": "Blocos de gelo com flocos de neve",
      "material.winterCandy.name": "Bengala doce", "material.winterCandy.detail": "Listras festivas vermelhas e brancas",
      "material.winterAurora.name": "Aurora boreal", "material.winterAurora.detail": "Brilho do céu de inverno",
      "winterCalendar.eyebrow": "Calendário festivo", "winterCalendar.title": "Calendário de recompensas",
      "winterCalendar.subtitle": "Entre todos os dias seguidos para aumentar sua recompensa.",
      "winterCalendar.streak": "Dias seguidos", "winterCalendar.todayReward": "Recompensa de hoje",
      "winterCalendar.claim": "Resgatar {amount} moedas", "winterCalendar.claimed": "Resgatado hoje",
      "winterCalendar.close": "Fechar sem resgatar",
      "winterCalendar.dayVisited": "Entrada no jogo: {date}", "winterCalendar.dayClaimed": "Recompensa recebida: {date}"
    },
    de: {
      "menu.event": "Neujahrsquest", "menu.eventReady": "Neujahr: Belohnung bereit",
      "shop.title": "Materialien und Festtags-Skins", "event.eyebrow": "Winter-Event",
      "event.title": "Neujahrsquest", "event.goalTitle": "Festliche Ziele",
      "event.goalText": "Sammle Punkte, erfülle Ziele und hole festliche Münzen!",
      "event.statusSoon": "Das Event beginnt bald", "event.statusActive": "Winter-Event läuft",
      "event.statusEnded": "Event beendet", "event.timerStarts": "Start in {time}",
      "event.timerEnds": "Endet in {time}", "event.timerEnded": "Am 1. Januar beendet",
      "event.claimAll": "Verfügbare Belohnungen abholen", "event.noRewards": "Keine Belohnungen verfügbar",
      "event.claim": "Abholen", "event.claimed": "Erhalten", "event.locked": "Noch {score} Punkte nötig",
      "event.reward": "+{amount} Münzen", "event.goalReached": "Das {score}-Punkte-Ziel ist erreicht!",
      "event.rewardToast": "+{amount} Festtagsmünzen", "toast.event": "Neujahrsquest",
      "material.winterSnow.name": "Schneeflocke", "material.winterSnow.detail": "Eisblöcke mit Schneeflockenmuster",
      "material.winterCandy.name": "Zuckerstange", "material.winterCandy.detail": "Festliche rot-weiße Streifen",
      "material.winterAurora.name": "Polarlicht", "material.winterAurora.detail": "Schimmernder Winterhimmel",
      "winterCalendar.eyebrow": "Festtagskalender", "winterCalendar.title": "Belohnungskalender",
      "winterCalendar.subtitle": "Komm jeden Tag zurück, um deine Belohnung zu steigern.",
      "winterCalendar.streak": "Tage in Folge", "winterCalendar.todayReward": "Heutige Belohnung",
      "winterCalendar.claim": "{amount} Münzen abholen", "winterCalendar.claimed": "Heute erhalten",
      "winterCalendar.close": "Ohne Belohnung schließen",
      "winterCalendar.dayVisited": "Spielbesuch: {date}", "winterCalendar.dayClaimed": "Belohnung erhalten: {date}"
    },
    it: {
      "menu.event": "Missione di Capodanno", "menu.eventReady": "Capodanno: premio pronto",
      "shop.title": "Materiali e skin festive", "event.eyebrow": "Evento invernale",
      "event.title": "Missione di Capodanno", "event.goalTitle": "Obiettivi festivi",
      "event.goalText": "Ottieni punti, completa gli obiettivi e raccogli monete festive!",
      "event.statusSoon": "L'evento inizia presto", "event.statusActive": "Evento invernale attivo",
      "event.statusEnded": "Evento terminato", "event.timerStarts": "Inizia tra {time}",
      "event.timerEnds": "Termina tra {time}", "event.timerEnded": "Terminato il 1 gennaio",
      "event.claimAll": "Riscatta i premi disponibili", "event.noRewards": "Nessun premio disponibile",
      "event.claim": "Riscatta", "event.claimed": "Riscattato", "event.locked": "Servono {score} punti",
      "event.reward": "+{amount} monete", "event.goalReached": "Obiettivo da {score} punti raggiunto!",
      "event.rewardToast": "+{amount} monete festive", "toast.event": "Missione di Capodanno",
      "material.winterSnow.name": "Fiocco di neve", "material.winterSnow.detail": "Blocchi ghiacciati decorati con fiocchi",
      "material.winterCandy.name": "Bastoncino", "material.winterCandy.detail": "Strisce festive rosse e bianche",
      "material.winterAurora.name": "Aurora boreale", "material.winterAurora.detail": "Riflessi del cielo invernale",
      "winterCalendar.eyebrow": "Calendario festivo", "winterCalendar.title": "Calendario delle ricompense",
      "winterCalendar.subtitle": "Accedi ogni giorno consecutivo per aumentare la ricompensa.",
      "winterCalendar.streak": "Giorni consecutivi", "winterCalendar.todayReward": "Premio di oggi",
      "winterCalendar.claim": "Riscuoti {amount} monete", "winterCalendar.claimed": "Riscosso oggi",
      "winterCalendar.close": "Chiudi senza riscuotere",
      "winterCalendar.dayVisited": "Accesso al gioco: {date}", "winterCalendar.dayClaimed": "Premio riscosso: {date}"
    },
    uk: {
      "menu.event": "Новорічний квест", "menu.eventReady": "Новий рік: нагорода готова",
      "shop.title": "Матеріали та святкові скіни", "event.eyebrow": "Зимова подія",
      "event.title": "Новорічний квест", "event.goalTitle": "Святкові цілі",
      "event.goalText": "Набирай очки, виконуй цілі та забирай святкові монети!",
      "event.statusSoon": "Подія скоро почнеться", "event.statusActive": "Зимова подія триває",
      "event.statusEnded": "Подію завершено", "event.timerStarts": "До початку: {time}",
      "event.timerEnds": "До завершення: {time}", "event.timerEnded": "Завершилася 1 січня",
      "event.claimAll": "Забрати доступні нагороди", "event.noRewards": "Немає доступних нагород",
      "event.claim": "Забрати", "event.claimed": "Отримано", "event.locked": "Потрібно {score} очок",
      "event.reward": "+{amount} монет", "event.goalReached": "Ціль на {score} очок досягнуто!",
      "event.rewardToast": "+{amount} святкових монет", "toast.event": "Новорічний квест",
      "material.winterSnow.name": "Сніжинка", "material.winterSnow.detail": "Крижаний блок із візерунком сніжинки",
      "material.winterCandy.name": "Цукеркова тростина", "material.winterCandy.detail": "Святкові червоно-білі смуги",
      "material.winterAurora.name": "Північне сяйво", "material.winterAurora.detail": "Переливи зимового неба",
      "winterCalendar.eyebrow": "Новорічний календар", "winterCalendar.title": "Календар нагород",
      "winterCalendar.subtitle": "Заходь щодня поспіль, щоб збільшити нагороду.",
      "winterCalendar.streak": "Днів поспіль", "winterCalendar.todayReward": "Сьогоднішня нагорода",
      "winterCalendar.claim": "Забрати {amount} монет", "winterCalendar.claimed": "Сьогодні отримано",
      "winterCalendar.close": "Закрити без нагороди",
      "winterCalendar.dayVisited": "Вхід у гру: {date}", "winterCalendar.dayClaimed": "Нагороду отримано: {date}"
    }
  };

  Object.entries(WINTER_TRANSLATIONS).forEach(([language, messages]) => {
    if (I18N[language]) {
      Object.assign(I18N[language], messages);
    }
  });

  const CUSTOM_BLOCK_TRANSLATIONS = {
    ru: {
      "developer.customBlock": "Добавить новый блок",
      "developer.customBlockTitle": "Конструктор блока",
      "developer.customBlockClose": "Закрыть конструктор блока",
      "developer.customBlockHint": "Нажимай клетки, чтобы собрать новый блок. После публикации он начнет выпадать среди фигур.",
      "developer.customBlockGrid": "Поле конструктора блока",
      "developer.customBlockPublish": "Выставить блок",
      "developer.customBlockClear": "Очистить",
      "developer.customBlockStatus": "{count} из {max} клеток",
      "developer.customBlockEmpty": "Выбери хотя бы 1 клетку",
      "developer.customBlockMax": "Можно выбрать до {max} клеток",
      "developer.customBlockDuplicate": "Такой блок уже выставлен",
      "developer.customBlockAdded": "Новый блок выставлен"
    },
    en: {
      "developer.customBlock": "Add new block",
      "developer.customBlockTitle": "Block builder",
      "developer.customBlockClose": "Close block builder",
      "developer.customBlockHint": "Tap cells to build a new block. After publishing, it can appear as a piece.",
      "developer.customBlockGrid": "Block builder grid",
      "developer.customBlockPublish": "Publish block",
      "developer.customBlockClear": "Clear",
      "developer.customBlockStatus": "{count} of {max} cells",
      "developer.customBlockEmpty": "Choose at least 1 cell",
      "developer.customBlockMax": "You can choose up to {max} cells",
      "developer.customBlockDuplicate": "This block is already published",
      "developer.customBlockAdded": "New block published"
    },
    es: {
      "developer.customBlock": "Agregar bloque",
      "developer.customBlockTitle": "Constructor de bloques",
      "developer.customBlockClose": "Cerrar constructor",
      "developer.customBlockHint": "Toca celdas para crear un bloque nuevo. Al publicarlo, podra aparecer como pieza.",
      "developer.customBlockGrid": "Cuadricula del constructor",
      "developer.customBlockPublish": "Publicar bloque",
      "developer.customBlockClear": "Limpiar",
      "developer.customBlockStatus": "{count} de {max} celdas",
      "developer.customBlockEmpty": "Elige al menos 1 celda",
      "developer.customBlockMax": "Puedes elegir hasta {max} celdas",
      "developer.customBlockDuplicate": "Este bloque ya esta publicado",
      "developer.customBlockAdded": "Bloque nuevo publicado"
    },
    fr: {
      "developer.customBlock": "Ajouter un bloc",
      "developer.customBlockTitle": "Constructeur de bloc",
      "developer.customBlockClose": "Fermer le constructeur",
      "developer.customBlockHint": "Touchez les cases pour creer un nouveau bloc. Apres publication, il pourra apparaitre comme piece.",
      "developer.customBlockGrid": "Grille du constructeur",
      "developer.customBlockPublish": "Publier le bloc",
      "developer.customBlockClear": "Effacer",
      "developer.customBlockStatus": "{count} sur {max} cases",
      "developer.customBlockEmpty": "Choisissez au moins 1 case",
      "developer.customBlockMax": "Vous pouvez choisir jusqu'a {max} cases",
      "developer.customBlockDuplicate": "Ce bloc est deja publie",
      "developer.customBlockAdded": "Nouveau bloc publie"
    },
    pt: {
      "developer.customBlock": "Adicionar bloco",
      "developer.customBlockTitle": "Construtor de bloco",
      "developer.customBlockClose": "Fechar construtor",
      "developer.customBlockHint": "Toque nas celulas para criar um novo bloco. Depois de publicar, ele pode aparecer como peca.",
      "developer.customBlockGrid": "Grade do construtor",
      "developer.customBlockPublish": "Publicar bloco",
      "developer.customBlockClear": "Limpar",
      "developer.customBlockStatus": "{count} de {max} celulas",
      "developer.customBlockEmpty": "Escolha pelo menos 1 celula",
      "developer.customBlockMax": "Voce pode escolher ate {max} celulas",
      "developer.customBlockDuplicate": "Este bloco ja foi publicado",
      "developer.customBlockAdded": "Novo bloco publicado"
    },
    de: {
      "developer.customBlock": "Block hinzufugen",
      "developer.customBlockTitle": "Block-Baukasten",
      "developer.customBlockClose": "Block-Baukasten schliessen",
      "developer.customBlockHint": "Tippe Zellen an, um einen neuen Block zu bauen. Nach dem Veroeffentlichen kann er als Figur erscheinen.",
      "developer.customBlockGrid": "Baukastenfeld",
      "developer.customBlockPublish": "Block veroffentlichen",
      "developer.customBlockClear": "Leeren",
      "developer.customBlockStatus": "{count} von {max} Zellen",
      "developer.customBlockEmpty": "Wahle mindestens 1 Zelle",
      "developer.customBlockMax": "Du kannst bis zu {max} Zellen wahlen",
      "developer.customBlockDuplicate": "Dieser Block ist schon veroffentlicht",
      "developer.customBlockAdded": "Neuer Block veroffentlicht"
    },
    it: {
      "developer.customBlock": "Aggiungi blocco",
      "developer.customBlockTitle": "Costruttore blocco",
      "developer.customBlockClose": "Chiudi costruttore",
      "developer.customBlockHint": "Tocca le celle per creare un nuovo blocco. Dopo la pubblicazione potra apparire come pezzo.",
      "developer.customBlockGrid": "Griglia del costruttore",
      "developer.customBlockPublish": "Pubblica blocco",
      "developer.customBlockClear": "Pulisci",
      "developer.customBlockStatus": "{count} di {max} celle",
      "developer.customBlockEmpty": "Scegli almeno 1 cella",
      "developer.customBlockMax": "Puoi scegliere fino a {max} celle",
      "developer.customBlockDuplicate": "Questo blocco e gia pubblicato",
      "developer.customBlockAdded": "Nuovo blocco pubblicato"
    },
    uk: {
      "developer.customBlock": "Додати новий блок",
      "developer.customBlockTitle": "Конструктор блока",
      "developer.customBlockClose": "Закрити конструктор блока",
      "developer.customBlockHint": "Натискай клітинки, щоб зібрати новий блок. Після публікації він зможе випадати серед фігур.",
      "developer.customBlockGrid": "Поле конструктора блока",
      "developer.customBlockPublish": "Виставити блок",
      "developer.customBlockClear": "Очистити",
      "developer.customBlockStatus": "{count} з {max} клітинок",
      "developer.customBlockEmpty": "Вибери хоча б 1 клітинку",
      "developer.customBlockMax": "Можна вибрати до {max} клітинок",
      "developer.customBlockDuplicate": "Такий блок уже виставлено",
      "developer.customBlockAdded": "Новий блок виставлено"
    }
  };

  const CUSTOM_BLOCK_CHANCE_TRANSLATIONS = {
    ru: {
      "developer.customBlockChanceLabel": "Шанс выпадения",
      "developer.customBlockChanceHint": "От 0.1% до 70%. 100% нельзя.",
      "developer.customBlockChanceInvalid": "Поставь шанс от {min}% до {max}%",
      "developer.customBlockAddedDetail": "{count} клеток, шанс {chance}%"
    },
    en: {
      "developer.customBlockChanceLabel": "Drop chance",
      "developer.customBlockChanceHint": "From 0.1% to 70%. 100% is not allowed.",
      "developer.customBlockChanceInvalid": "Set a chance from {min}% to {max}%",
      "developer.customBlockAddedDetail": "{count} cells, {chance}% chance"
    },
    es: {
      "developer.customBlockChanceLabel": "Probabilidad",
      "developer.customBlockChanceHint": "De 0.1% a 70%. No se permite 100%.",
      "developer.customBlockChanceInvalid": "Pon una probabilidad de {min}% a {max}%",
      "developer.customBlockAddedDetail": "{count} celdas, {chance}% de probabilidad"
    },
    fr: {
      "developer.customBlockChanceLabel": "Chance d'apparition",
      "developer.customBlockChanceHint": "De 0.1% a 70%. 100% est interdit.",
      "developer.customBlockChanceInvalid": "Choisissez une chance de {min}% a {max}%",
      "developer.customBlockAddedDetail": "{count} cases, {chance}% de chance"
    },
    pt: {
      "developer.customBlockChanceLabel": "Chance de aparecer",
      "developer.customBlockChanceHint": "De 0.1% a 70%. 100% nao e permitido.",
      "developer.customBlockChanceInvalid": "Defina uma chance de {min}% a {max}%",
      "developer.customBlockAddedDetail": "{count} celulas, {chance}% de chance"
    },
    de: {
      "developer.customBlockChanceLabel": "Dropchance",
      "developer.customBlockChanceHint": "Von 0.1% bis 70%. 100% ist nicht erlaubt.",
      "developer.customBlockChanceInvalid": "Setze eine Chance von {min}% bis {max}%",
      "developer.customBlockAddedDetail": "{count} Zellen, {chance}% Chance"
    },
    it: {
      "developer.customBlockChanceLabel": "Probabilita",
      "developer.customBlockChanceHint": "Da 0.1% a 70%. 100% non e consentito.",
      "developer.customBlockChanceInvalid": "Imposta una probabilita da {min}% a {max}%",
      "developer.customBlockAddedDetail": "{count} celle, {chance}% di probabilita"
    },
    uk: {
      "developer.customBlockChanceLabel": "Шанс випадання",
      "developer.customBlockChanceHint": "Від 0.1% до 70%. 100% не можна.",
      "developer.customBlockChanceInvalid": "Постав шанс від {min}% до {max}%",
      "developer.customBlockAddedDetail": "{count} клітинок, шанс {chance}%"
    }
  };

  Object.entries(CUSTOM_BLOCK_CHANCE_TRANSLATIONS).forEach(([language, messages]) => {
    if (CUSTOM_BLOCK_TRANSLATIONS[language]) {
      Object.assign(CUSTOM_BLOCK_TRANSLATIONS[language], messages);
    }
  });

  Object.entries(CUSTOM_BLOCK_TRANSLATIONS).forEach(([language, messages]) => {
    if (I18N[language]) {
      Object.assign(I18N[language], messages);
    }
  });

  const ONLINE_LEADERBOARD_TRANSLATIONS = {
    ru: {
      "leaderboard.tabTop": "Топ-10",
      "leaderboard.tabSearch": "Поиск",
      "leaderboard.searchLabel": "Поиск игроков по имени",
      "leaderboard.searchPlaceholder": "Введите имя игрока",
      "leaderboard.searchHint": "Введите имя или его часть.",
      "leaderboard.searchStart": "Введите имя игрока, чтобы найти его.",
      "leaderboard.noMatches": "Игроки с таким именем не найдены.",
      "leaderboard.namePrompt": "Введите имя игрока для топа (до 24 символов):",
      "leaderboard.nameRequired": "Чтобы играть, укажите имя.",
      "leaderboard.onlineDisabled": "Онлайн-топ не подключен. Сейчас показан локальный топ.",
      "leaderboard.onlineLoading": "Загружаем онлайн-топ...",
      "leaderboard.onlineReady": "Онлайн-топ включен. Рекорды видны на разных устройствах.",
      "leaderboard.onlineError": "Онлайн-топ недоступен. Показан локальный топ.",
      "leaderboard.onlineWriteError": "Онлайн-топ загружен, но запись не отправилась. Проверь правила Firebase.",
      "developer.onlineTop": "Онлайн-топ",
      "developer.onlineTopHint": "URL в этом поле действует только в этом браузере. Для общей таблицы укажи его в ONLINE_LEADERBOARD_URL файла script.js.",
      "developer.onlineTopSave": "Сохранить",
      "developer.onlineTopSaved": "Онлайн-топ подключен",
      "developer.onlineTopCleared": "Онлайн-топ отключен",
      "developer.onlineTopInvalid": "Нужен Firebase HTTPS URL"
    },
    en: {
      "leaderboard.tabTop": "Top 10",
      "leaderboard.tabSearch": "Search",
      "leaderboard.searchLabel": "Search players by name",
      "leaderboard.searchPlaceholder": "Enter a player name",
      "leaderboard.searchHint": "Enter a name or part of one.",
      "leaderboard.searchStart": "Enter a player name to search.",
      "leaderboard.noMatches": "No players with that name were found.",
      "leaderboard.namePrompt": "Enter the player name for the leaderboard (up to 24 characters):",
      "leaderboard.nameRequired": "Enter a name to play.",
      "leaderboard.onlineDisabled": "Online top is not connected. Showing local scores.",
      "leaderboard.onlineLoading": "Loading online top...",
      "leaderboard.onlineReady": "Online top is enabled. Scores are visible across devices.",
      "leaderboard.onlineError": "Online top is unavailable. Showing local scores.",
      "leaderboard.onlineWriteError": "Online top loaded, but this score could not be sent. Check Firebase rules.",
      "developer.onlineTop": "Online top",
      "developer.onlineTopHint": "This field applies only in this browser. Set ONLINE_LEADERBOARD_URL in script.js to share scores with everyone.",
      "developer.onlineTopSave": "Save",
      "developer.onlineTopSaved": "Online top connected",
      "developer.onlineTopCleared": "Online top disabled",
      "developer.onlineTopInvalid": "Firebase HTTPS URL is required"
    },
    es: {
      "leaderboard.tabTop": "Top 10",
      "leaderboard.tabSearch": "Buscar",
      "leaderboard.searchLabel": "Buscar jugadores por nombre",
      "leaderboard.searchPlaceholder": "Escribe un nombre",
      "leaderboard.searchHint": "Escribe un nombre o parte de uno.",
      "leaderboard.searchStart": "Escribe un nombre para buscar.",
      "leaderboard.noMatches": "No se encontraron jugadores con ese nombre.",
      "leaderboard.namePrompt": "Escribe el nombre para la clasificación (máximo 24 caracteres):",
      "leaderboard.nameRequired": "Escribe un nombre para jugar.",
      "leaderboard.onlineDisabled": "El top online no esta conectado. Se muestra el top local.",
      "leaderboard.onlineLoading": "Cargando top online...",
      "leaderboard.onlineReady": "Top online activado. Los records se ven en varios dispositivos.",
      "leaderboard.onlineError": "El top online no esta disponible. Se muestra el top local.",
      "leaderboard.onlineWriteError": "Se cargo el top, pero no se pudo enviar la puntuacion. Revisa las reglas de Firebase.",
      "developer.onlineTop": "Top online",
      "developer.onlineTopHint": "Este campo solo funciona en este navegador. Define ONLINE_LEADERBOARD_URL en script.js para compartir los resultados.",
      "developer.onlineTopSave": "Guardar",
      "developer.onlineTopSaved": "Top online conectado",
      "developer.onlineTopCleared": "Top online desactivado",
      "developer.onlineTopInvalid": "Se necesita una URL HTTPS de Firebase"
    },
    fr: {
      "leaderboard.tabTop": "Top 10",
      "leaderboard.tabSearch": "Recherche",
      "leaderboard.searchLabel": "Rechercher un joueur par nom",
      "leaderboard.searchPlaceholder": "Saisissez un nom",
      "leaderboard.searchHint": "Saisissez un nom ou une partie du nom.",
      "leaderboard.searchStart": "Saisissez un nom pour lancer la recherche.",
      "leaderboard.noMatches": "Aucun joueur avec ce nom n'a été trouvé.",
      "leaderboard.namePrompt": "Saisissez le nom du joueur (24 caractères maximum) :",
      "leaderboard.nameRequired": "Saisissez un nom pour jouer.",
      "leaderboard.onlineDisabled": "Le top en ligne n'est pas connecte. Top local affiche.",
      "leaderboard.onlineLoading": "Chargement du top en ligne...",
      "leaderboard.onlineReady": "Top en ligne active. Les scores sont visibles sur plusieurs appareils.",
      "leaderboard.onlineError": "Top en ligne indisponible. Top local affiche.",
      "leaderboard.onlineWriteError": "Top charge, mais le score n'a pas pu etre envoye. Verifiez les regles Firebase.",
      "developer.onlineTop": "Top en ligne",
      "developer.onlineTopHint": "Ce champ ne s'applique qu'a ce navigateur. Definissez ONLINE_LEADERBOARD_URL dans script.js pour partager les scores.",
      "developer.onlineTopSave": "Enregistrer",
      "developer.onlineTopSaved": "Top en ligne connecte",
      "developer.onlineTopCleared": "Top en ligne desactive",
      "developer.onlineTopInvalid": "Une URL HTTPS Firebase est requise"
    },
    pt: {
      "leaderboard.tabTop": "Top 10",
      "leaderboard.tabSearch": "Buscar",
      "leaderboard.searchLabel": "Buscar jogadores por nome",
      "leaderboard.searchPlaceholder": "Digite um nome",
      "leaderboard.searchHint": "Digite um nome ou parte dele.",
      "leaderboard.searchStart": "Digite um nome para pesquisar.",
      "leaderboard.noMatches": "Nenhum jogador com esse nome foi encontrado.",
      "leaderboard.namePrompt": "Digite o nome do jogador (até 24 caracteres):",
      "leaderboard.nameRequired": "Digite um nome para jogar.",
      "leaderboard.onlineDisabled": "O top online nao esta conectado. Mostrando top local.",
      "leaderboard.onlineLoading": "Carregando top online...",
      "leaderboard.onlineReady": "Top online ativado. Pontuacoes aparecem em varios dispositivos.",
      "leaderboard.onlineError": "Top online indisponivel. Mostrando top local.",
      "leaderboard.onlineWriteError": "Top carregado, mas nao foi possivel enviar a pontuacao. Verifique as regras do Firebase.",
      "developer.onlineTop": "Top online",
      "developer.onlineTopHint": "Este campo vale apenas neste navegador. Defina ONLINE_LEADERBOARD_URL em script.js para compartilhar os resultados.",
      "developer.onlineTopSave": "Salvar",
      "developer.onlineTopSaved": "Top online conectado",
      "developer.onlineTopCleared": "Top online desativado",
      "developer.onlineTopInvalid": "E necessaria uma URL HTTPS do Firebase"
    },
    de: {
      "leaderboard.tabTop": "Top 10",
      "leaderboard.tabSearch": "Suche",
      "leaderboard.searchLabel": "Spieler nach Namen suchen",
      "leaderboard.searchPlaceholder": "Spielernamen eingeben",
      "leaderboard.searchHint": "Geben Sie einen Namen oder einen Teil davon ein.",
      "leaderboard.searchStart": "Geben Sie einen Namen für die Suche ein.",
      "leaderboard.noMatches": "Keine Spieler mit diesem Namen gefunden.",
      "leaderboard.namePrompt": "Spielernamen für die Rangliste eingeben (maximal 24 Zeichen):",
      "leaderboard.nameRequired": "Geben Sie einen Namen ein, um zu spielen.",
      "leaderboard.onlineDisabled": "Online-Topliste ist nicht verbunden. Lokale Topliste wird gezeigt.",
      "leaderboard.onlineLoading": "Online-Topliste wird geladen...",
      "leaderboard.onlineReady": "Online-Topliste aktiv. Punkte sind auf mehreren Geraeten sichtbar.",
      "leaderboard.onlineError": "Online-Topliste nicht erreichbar. Lokale Topliste wird gezeigt.",
      "leaderboard.onlineWriteError": "Topliste geladen, aber der Punktestand konnte nicht gesendet werden. Firebase-Regeln pruefen.",
      "developer.onlineTop": "Online-Topliste",
      "developer.onlineTopHint": "Dieses Feld gilt nur in diesem Browser. Setzen Sie ONLINE_LEADERBOARD_URL in script.js, um Punkte zu teilen.",
      "developer.onlineTopSave": "Speichern",
      "developer.onlineTopSaved": "Online-Topliste verbunden",
      "developer.onlineTopCleared": "Online-Topliste deaktiviert",
      "developer.onlineTopInvalid": "Firebase HTTPS URL erforderlich"
    },
    it: {
      "leaderboard.tabTop": "Top 10",
      "leaderboard.tabSearch": "Cerca",
      "leaderboard.searchLabel": "Cerca giocatori per nome",
      "leaderboard.searchPlaceholder": "Inserisci un nome",
      "leaderboard.searchHint": "Inserisci un nome o una parte del nome.",
      "leaderboard.searchStart": "Inserisci un nome per cercare.",
      "leaderboard.noMatches": "Nessun giocatore trovato con questo nome.",
      "leaderboard.namePrompt": "Inserisci il nome del giocatore (massimo 24 caratteri):",
      "leaderboard.nameRequired": "Inserisci un nome per giocare.",
      "leaderboard.onlineDisabled": "Top online non collegata. Viene mostrata la top locale.",
      "leaderboard.onlineLoading": "Caricamento top online...",
      "leaderboard.onlineReady": "Top online attiva. I punteggi sono visibili su piu dispositivi.",
      "leaderboard.onlineError": "Top online non disponibile. Viene mostrata la top locale.",
      "leaderboard.onlineWriteError": "Top caricata, ma il punteggio non e stato inviato. Controlla le regole Firebase.",
      "developer.onlineTop": "Top online",
      "developer.onlineTopHint": "Questo campo vale solo in questo browser. Imposta ONLINE_LEADERBOARD_URL in script.js per condividere i punteggi.",
      "developer.onlineTopSave": "Salva",
      "developer.onlineTopSaved": "Top online collegata",
      "developer.onlineTopCleared": "Top online disattivata",
      "developer.onlineTopInvalid": "Serve una URL HTTPS Firebase"
    },
    uk: {
      "leaderboard.tabTop": "Топ-10",
      "leaderboard.tabSearch": "Пошук",
      "leaderboard.searchLabel": "Пошук гравців за іменем",
      "leaderboard.searchPlaceholder": "Введіть ім’я гравця",
      "leaderboard.searchHint": "Введіть ім’я або його частину.",
      "leaderboard.searchStart": "Введіть ім’я гравця для пошуку.",
      "leaderboard.noMatches": "Гравців із таким ім’ям не знайдено.",
      "leaderboard.namePrompt": "Введіть ім’я для топу (до 24 символів):",
      "leaderboard.nameRequired": "Щоб грати, вкажіть ім’я.",
      "leaderboard.onlineDisabled": "Онлайн-топ не підключено. Зараз показано локальний топ.",
      "leaderboard.onlineLoading": "Завантажуємо онлайн-топ...",
      "leaderboard.onlineReady": "Онлайн-топ увімкнено. Рекорди видно на різних пристроях.",
      "leaderboard.onlineError": "Онлайн-топ недоступний. Показано локальний топ.",
      "leaderboard.onlineWriteError": "Онлайн-топ завантажено, але результат не надіслано. Перевір правила Firebase.",
      "developer.onlineTop": "Онлайн-топ",
      "developer.onlineTopHint": "Це поле діє лише в цьому браузері. Вкажи ONLINE_LEADERBOARD_URL у script.js, щоб ділитися результатами.",
      "developer.onlineTopSave": "Зберегти",
      "developer.onlineTopSaved": "Онлайн-топ підключено",
      "developer.onlineTopCleared": "Онлайн-топ вимкнено",
      "developer.onlineTopInvalid": "Потрібен Firebase HTTPS URL"
    }
  };

  Object.entries(ONLINE_LEADERBOARD_TRANSLATIONS).forEach(([language, messages]) => {
    if (I18N[language]) {
      Object.assign(I18N[language], messages);
    }
  });

  const ADMIN_FEATURE_TRANSLATIONS = {
    ru: {
      "playerName.eyebrow": "Профиль игрока",
      "playerName.title": "Как тебя зовут?",
      "playerName.label": "Имя игрока",
      "playerName.continue": "Продолжить",
      "playerName.cancel": "Назад",
      "playerName.error": "Введи имя от 1 до 24 символов.",
      "admin.panel": "Админ-панель",
      "admin.eyebrow": "Админ-панель",
      "admin.title": "Инструменты администратора",
      "admin.close": "Закрыть админ-панель",
      "admin.levelLabel": "Уровень {level}",
      "admin.levelNone": "Без прав",
      "admin.level1Desc": "Добавление монет себе. Новые функции можно будет добавить позже.",
      "admin.level2Desc": "Всё с первого уровня и установка своего счёта до 100 000 000.",
      "admin.level3Desc": "Всё с первых двух уровней и бан обычных игроков по причине.",
      "admin.localOnly": "Уровни и баны пока сохраняются только в этом браузере.",
      "admin.coinsAmount": "Сколько монет добавить себе",
      "admin.addCoins": "Добавить монеты",
      "admin.coinsInvalid": "Укажи положительное количество монет.",
      "admin.coinsToast": "Монеты добавлены",
      "admin.scoreAmount": "Установить себе очки",
      "admin.scoreLimit": "Максимум: 100 000 000",
      "admin.setScore": "Установить очки",
      "admin.scoreInvalid": "Счёт должен быть от 0 до 100 000 000.",
      "admin.scoreToast": "Счёт обновлён",
      "admin.target": "Игрок",
      "admin.targetHint": "Администраторов нельзя забанить.",
      "admin.duration": "Срок бана",
      "admin.durationHint": "Укажи срок и обязательную причину.",
      "admin.oneHour": "1 час",
      "admin.oneDay": "1 день",
      "admin.sevenDays": "7 дней",
      "admin.permanent": "Навсегда",
      "admin.reason": "Причина",
      "admin.reasonRequired": "Укажи причину бана.",
      "admin.ban": "Забанить игрока",
      "admin.unban": "Снять бан",
      "admin.noTargets": "Нет доступных игроков для бана.",
      "admin.targetProtected": "Нельзя банить себя, разработчика или администратора.",
      "admin.banToast": "Бан выдан игроку: {name}",
      "admin.unbanToast": "Бан снят",
      "admin.bannedMessage": "Тебе запрещено начинать новые игры. Причина: {reason}",
      "leaderboard.adminLevel": "Админ, уровень {level}",
      "developer.adminLevel": "Уровень админа",
      "developer.setAdminLevel": "Назначить уровень",
      "developer.adminLevelSaved": "Уровень администратора обновлён"
    },
    en: {
      "playerName.eyebrow": "Player profile",
      "playerName.title": "What is your name?",
      "playerName.label": "Player name",
      "playerName.continue": "Continue",
      "playerName.cancel": "Back",
      "playerName.error": "Enter a name from 1 to 24 characters.",
      "admin.panel": "Admin panel",
      "admin.eyebrow": "Admin panel",
      "admin.title": "Administrator tools",
      "admin.close": "Close admin panel",
      "admin.levelLabel": "Level {level}",
      "admin.levelNone": "No permissions",
      "admin.level1Desc": "Add coins to yourself. More features can be added later.",
      "admin.level2Desc": "Level 1 features plus setting your score up to 100,000,000.",
      "admin.level3Desc": "Levels 1 and 2 plus banning regular players with a reason.",
      "admin.localOnly": "Admin levels and bans are currently saved only in this browser.",
      "admin.coinsAmount": "Coins to add to yourself",
      "admin.addCoins": "Add coins",
      "admin.coinsInvalid": "Enter a positive number of coins.",
      "admin.coinsToast": "Coins added",
      "admin.scoreAmount": "Set your score",
      "admin.scoreLimit": "Maximum: 100,000,000",
      "admin.setScore": "Set score",
      "admin.scoreInvalid": "Score must be between 0 and 100,000,000.",
      "admin.scoreToast": "Score updated",
      "admin.target": "Player",
      "admin.targetHint": "Administrators cannot be banned.",
      "admin.duration": "Ban duration",
      "admin.durationHint": "Choose a duration and enter a reason.",
      "admin.oneHour": "1 hour",
      "admin.oneDay": "1 day",
      "admin.sevenDays": "7 days",
      "admin.permanent": "Forever",
      "admin.reason": "Reason",
      "admin.reasonRequired": "Enter a reason for the ban.",
      "admin.ban": "Ban player",
      "admin.unban": "Unban player",
      "admin.noTargets": "No eligible players to ban.",
      "admin.targetProtected": "You cannot ban yourself, the developer, or an administrator.",
      "admin.banToast": "Player banned: {name}",
      "admin.unbanToast": "Ban removed",
      "admin.bannedMessage": "You cannot start new games. Reason: {reason}",
      "leaderboard.adminLevel": "Admin, level {level}",
      "developer.adminLevel": "Admin level",
      "developer.setAdminLevel": "Assign level",
      "developer.adminLevelSaved": "Administrator level updated"
    }
  };

  Object.entries(ADMIN_FEATURE_TRANSLATIONS).forEach(([language, messages]) => {
    if (I18N[language]) {
      Object.assign(I18N[language], messages);
    }
  });

  const dom = {
    board: document.querySelector("#board"),
    pieceTray: document.querySelector("#pieceTray"),
    particleCanvas: document.querySelector("#particleCanvas"),
    scorePopLayer: document.querySelector("#scorePopLayer"),
    toastStack: document.querySelector("#toastStack"),
    scoreValue: document.querySelector("#scoreValue"),
    highScoreValue: document.querySelector("#highScoreValue"),
    coinsValue: document.querySelector("#coinsValue"),
    difficultyBadge: document.querySelector("#difficultyBadge"),
    statusRibbon: document.querySelector("#statusRibbon"),
    openMenuButton: document.querySelector("#openMenuButton"),
    pauseButton: document.querySelector("#pauseButton"),
    restartButton: document.querySelector("#restartButton"),
    muteButton: document.querySelector("#muteButton"),
    playButton: document.querySelector("#playButton"),
    dailyButton: document.querySelector("#dailyButton"),
    eventButton: document.querySelector("#eventButton"),
    updatesButton: document.querySelector("#updatesButton"),
    shopButton: document.querySelector("#shopButton"),
    clickerButton: document.querySelector("#clickerButton"),
    achievementsButton: document.querySelector("#achievementsButton"),
    statsButton: document.querySelector("#statsButton"),
    leaderboardButton: document.querySelector("#leaderboardButton"),
    developerButton: document.querySelector("#developerButton"),
    settingsButton: document.querySelector("#settingsButton"),
    resumeButton: document.querySelector("#resumeButton"),
    pauseRestartButton: document.querySelector("#pauseRestartButton"),
    pauseMenuButton: document.querySelector("#pauseMenuButton"),
    gameOverRestartButton: document.querySelector("#gameOverRestartButton"),
    gameOverMenuButton: document.querySelector("#gameOverMenuButton"),
    gameOverStatsButton: document.querySelector("#gameOverStatsButton"),
    gameOverScore: document.querySelector("#gameOverScore"),
    gameOverBest: document.querySelector("#gameOverBest"),
    gameOverLines: document.querySelector("#gameOverLines"),
    difficultyControls: document.querySelector("#difficultyControls"),
    difficultyHint: document.querySelector("#difficultyHint"),
    languageSelect: document.querySelector("#languageSelect"),
    languageHint: document.querySelector("#languageHint"),
    settingsSoundButton: document.querySelector("#settingsSoundButton"),
    soundHint: document.querySelector("#soundHint"),
    materialHint: document.querySelector("#materialHint"),
    materialShop: document.querySelector("#materialShop"),
    walletCoinsValue: document.querySelector("#walletCoinsValue"),
    shopMaterialHint: document.querySelector("#shopMaterialHint"),
    shopMaterialShop: document.querySelector("#shopMaterialShop"),
    shopWalletCoinsValue: document.querySelector("#shopWalletCoinsValue"),
    customSkinInput: document.querySelector("#customSkinInput"),
    statHighScore: document.querySelector("#statHighScore"),
    statGamesPlayed: document.querySelector("#statGamesPlayed"),
    statBlocksPlaced: document.querySelector("#statBlocksPlaced"),
    statLinesCleared: document.querySelector("#statLinesCleared"),
    leaderboardTabs: document.querySelector("#leaderboardTabs"),
    leaderboardSearchPanel: document.querySelector("#leaderboardSearchPanel"),
    leaderboardSearchInput: document.querySelector("#leaderboardSearchInput"),
    leaderboardList: document.querySelector("#leaderboardList"),
    leaderboardDetail: document.querySelector("#leaderboardDetail"),
    onlineLeaderboardStatus: document.querySelector("#onlineLeaderboardStatus"),
    clickerCircle: document.querySelector("#clickerCircle"),
    clickerProgressValue: document.querySelector("#clickerProgressValue"),
    clickerGoalValue: document.querySelector("#clickerGoalValue"),
    clickerProgressFill: document.querySelector("#clickerProgressFill"),
    clickerHint: document.querySelector("#clickerHint"),
    developerCodeInput: document.querySelector("#developerCodeInput"),
    developerUnlockButton: document.querySelector("#developerUnlockButton"),
    devScoreInput: document.querySelector("#devScoreInput"),
    devHighScoreInput: document.querySelector("#devHighScoreInput"),
    devCoinsInput: document.querySelector("#devCoinsInput"),
    devMaterialSelect: document.querySelector("#devMaterialSelect"),
    devSetScoreButton: document.querySelector("#devSetScoreButton"),
    devSetHighScoreButton: document.querySelector("#devSetHighScoreButton"),
    devSetCoinsButton: document.querySelector("#devSetCoinsButton"),
    devApplyMaterialButton: document.querySelector("#devApplyMaterialButton"),
    devUnlockMaterialsButton: document.querySelector("#devUnlockMaterialsButton"),
    devClearBoardButton: document.querySelector("#devClearBoardButton"),
    devNewPiecesButton: document.querySelector("#devNewPiecesButton"),
    devSpawnGoldButton: document.querySelector("#devSpawnGoldButton"),
    devCustomBlockButton: document.querySelector("#devCustomBlockButton"),
    devLeaderboardToggle: document.querySelector("#devLeaderboardToggle"),
    devFreeShopToggle: document.querySelector("#devFreeShopToggle"),
    devOnlineUrlInput: document.querySelector("#devOnlineUrlInput"),
    devSaveOnlineUrlButton: document.querySelector("#devSaveOnlineUrlButton"),
    customBlockGrid: document.querySelector("#customBlockGrid"),
    customBlockStatus: document.querySelector("#customBlockStatus"),
    customBlockChanceInput: document.querySelector("#customBlockChanceInput"),
    customBlockPublishButton: document.querySelector("#customBlockPublishButton"),
    customBlockClearButton: document.querySelector("#customBlockClearButton"),
    achievementList: document.querySelector("#achievementList"),
    dailyTitle: document.querySelector("#dailyTitle"),
    dailyRewardAmount: document.querySelector("#dailyRewardAmount"),
    dailyStreakValue: document.querySelector("#dailyStreakValue"),
    dailyBankedValue: document.querySelector("#dailyBankedValue"),
    claimDailyButton: document.querySelector("#claimDailyButton"),
    winterCalendarStreakValue: document.querySelector("#winterCalendarStreakValue"),
    winterCalendarRewardValue: document.querySelector("#winterCalendarRewardValue"),
    winterCalendarRange: document.querySelector("#winterCalendarRange"),
    winterCalendarGrid: document.querySelector("#winterCalendarGrid"),
    winterCalendarMessage: document.querySelector("#winterCalendarMessage"),
    winterCalendarClaimButton: document.querySelector("#winterCalendarClaimButton"),
    claimEventButton: document.querySelector("#claimEventButton"),
    eventStatus: document.querySelector("#eventStatus"),
    eventTimer: document.querySelector("#eventTimer"),
    eventGoalText: document.querySelector("#eventGoalText"),
    eventProgressBar: document.querySelector("#eventProgressBar"),
    eventProgressText: document.querySelector("#eventProgressText"),
    eventReward: document.querySelector("#eventReward"),
    eventGoals: document.querySelector("#eventGoals"),
    nextUpdateStatus: document.querySelector("#nextUpdateStatus"),
    nextUpdateTimer: document.querySelector("#nextUpdateTimer"),
    nextUpdateDate: document.querySelector("#nextUpdateDate"),
    menuBestScore: document.querySelector("#menuBestScore"),
    menuDailyStreak: document.querySelector("#menuDailyStreak"),
    modals: {
      mainMenu: document.querySelector("#mainMenu"),
      pauseModal: document.querySelector("#pauseModal"),
      gameOverModal: document.querySelector("#gameOverModal"),
      settingsModal: document.querySelector("#settingsModal"),
      shopModal: document.querySelector("#shopModal"),
      leaderboardModal: document.querySelector("#leaderboardModal"),
      clickerModal: document.querySelector("#clickerModal"),
      developerLoginModal: document.querySelector("#developerLoginModal"),
      developerModal: document.querySelector("#developerModal"),
      customBlockModal: document.querySelector("#customBlockModal"),
      eventModal: document.querySelector("#eventModal"),
      updatesModal: document.querySelector("#updatesModal"),
      statsModal: document.querySelector("#statsModal"),
      achievementsModal: document.querySelector("#achievementsModal"),
      dailyModal: document.querySelector("#dailyModal"),
      winterCalendarModal: document.querySelector("#winterCalendarModal")
    }
  };

  const state = {
    board: createEmptyBoard(),
    pieces: [],
    score: 0,
    linesThisGame: 0,
    blocksThisGame: 0,
    running: false,
    paused: false,
    busy: false,
    gameOver: false,
    difficulty: "normal",
    coinMilestonesAwarded: 0,
    goldenBlockIndex: -1,
    leaderboardTab: "top",
    leaderboardSearchQuery: "",
    selectedLeaderboardId: "",
    performanceLite: false,
    clickerClicksSinceSave: 0,
    customBlockDraft: new Set(),
    onlineLeaderboardEntries: [],
    onlineLeaderboardStatus: "disabled",
    onlineLeaderboardError: "",
    onlineLeaderboardLastSync: 0,
    onlineLeaderboardSyncing: false,
    drag: null
  };

  let save = loadSave();
  let pieceSerial = 0;
  let modalBackTarget = null;
  let audioContext = null;
  let cellEls = [];
  let previewCells = [];
  let particles = [];
  let renderedGoldenBlockIndex = -2;
  let renderedGoldenBlockLanguage = "";
  let particleFrame = 0;
  let lastParticleTime = 0;
  let canvasContext = null;
  let eventTicker = 0;
  let updatesTicker = 0;
  let resizeFrame = 0;
  let clickerSaveTimer = 0;
  let languageChannel = null;

  function createEmptyBoard() {
    return Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(null));
  }

  function loadSave() {
    const defaults = {
      highScore: 0,
      leaderboard: [],
      playerId: createLeaderboardId("player"),
      playerName: "",
      adminLevel: 0,
      playerAdminData: {},
      onlineLeaderboardUrl: ONLINE_LEADERBOARD_URL,
      customBlocks: [],
      clicker: {
        clicks: 0,
        completedAt: "",
        claimedRewards: []
      },
      gamesPlayed: 0,
      totalBlocksPlaced: 0,
      totalLinesCleared: 0,
      coins: 0,
      ownedMaterials: ["neon"],
      selectedMaterial: "neon",
      customSkinData: "",
      developerUnlocked: false,
      devOverrides: {
        leaderboardUnlocked: false,
        freeShop: false
      },
      bestCombo: 0,
      achievements: {},
      events: {
        [JULY_EVENT_ID]: {
          score: 0,
          claimedGoals: [],
          claimedAt: ""
        },
        [WINTER_EVENT_ID]: {
          score: 0,
          claimedGoals: [],
          claimedAt: ""
        }
      },
      lastDailyClaim: "",
      dailyStreak: 0,
      dailyBonusBank: 0,
      winterCalendar: {
        lastVisitDate: "",
        streak: 0,
        visitedDates: [],
        claimedDates: []
      },
      settings: {
        sound: true,
        difficulty: "normal",
        language: "ru"
      }
    };

    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      const loaded = {
        ...defaults,
        ...parsed,
        achievements: { ...defaults.achievements, ...(parsed.achievements || {}) },
        events: { ...defaults.events, ...(parsed.events || {}) },
        clicker: { ...defaults.clicker, ...(parsed.clicker || {}) },
        devOverrides: { ...defaults.devOverrides, ...(parsed.devOverrides || {}) },
        winterCalendar: {
          ...defaults.winterCalendar,
          ...(parsed.winterCalendar && typeof parsed.winterCalendar === "object" ? parsed.winterCalendar : {})
        },
        settings: { ...defaults.settings, ...(parsed.settings || {}) }
      };
      loaded.developerUnlocked = Boolean(loaded.developerUnlocked);
      loaded.playerId = typeof loaded.playerId === "string" && loaded.playerId
        ? loaded.playerId.slice(0, 80)
        : createLeaderboardId("player");
      loaded.playerName = sanitizePlayerName(loaded.playerName);
      loaded.winterCalendar.lastVisitDate = isWinterCalendarDateKey(loaded.winterCalendar.lastVisitDate)
        ? loaded.winterCalendar.lastVisitDate
        : "";
      loaded.winterCalendar.streak = Number.isFinite(Number(loaded.winterCalendar.streak))
        ? Math.max(0, Math.min(365, Math.floor(loaded.winterCalendar.streak)))
        : 0;
      ["visitedDates", "claimedDates"].forEach((key) => {
        loaded.winterCalendar[key] = Array.isArray(loaded.winterCalendar[key])
          ? [...new Set(loaded.winterCalendar[key].filter(isWinterCalendarDateKey))].slice(-40)
          : [];
      });
      loaded.adminLevel = normalizeAdminLevel(loaded.adminLevel);
      loaded.playerAdminData = loaded.playerAdminData && typeof loaded.playerAdminData === "object" && !Array.isArray(loaded.playerAdminData)
        ? loaded.playerAdminData
        : {};
      Object.entries(loaded.playerAdminData).forEach(([playerId, profile]) => {
        if (!profile || typeof profile !== "object") {
          delete loaded.playerAdminData[playerId];
          return;
        }
        loaded.playerAdminData[playerId] = {
          adminLevel: normalizeAdminLevel(profile.adminLevel),
          banned: isActiveBan(profile),
          banExpiresAt: typeof profile.banExpiresAt === "string" ? profile.banExpiresAt : "",
          banReason: sanitizeAdminReason(profile.banReason)
        };
      });
      loaded.adminLevel = normalizeAdminLevel(
        loaded.playerAdminData[loaded.playerId] ? loaded.playerAdminData[loaded.playerId].adminLevel : loaded.adminLevel
      );
      loaded.onlineLeaderboardUrl = sanitizeOnlineLeaderboardUrl(ONLINE_LEADERBOARD_URL || loaded.onlineLeaderboardUrl);
      loaded.devOverrides.leaderboardUnlocked = Boolean(loaded.devOverrides.leaderboardUnlocked);
      loaded.devOverrides.freeShop = Boolean(loaded.devOverrides.freeShop);
      loaded.customSkinData = typeof loaded.customSkinData === "string" && loaded.customSkinData.startsWith("data:image/")
        ? loaded.customSkinData
        : "";
      loaded.events[JULY_EVENT_ID] = {
        ...defaults.events[JULY_EVENT_ID],
        ...(loaded.events[JULY_EVENT_ID] || {})
      };
      loaded.events[WINTER_EVENT_ID] = {
        ...defaults.events[WINTER_EVENT_ID],
        ...(loaded.events[WINTER_EVENT_ID] || {})
      };
      const materialIds = new Set(BLOCK_MATERIALS.map((material) => material.id));
      loaded.coins = Number.isFinite(Number(loaded.coins)) ? Math.max(0, Math.floor(Number(loaded.coins))) : 0;
      loaded.customBlocks = Array.isArray(loaded.customBlocks)
        ? loaded.customBlocks
          .map((block, index) => sanitizeCustomBlock(block, index))
          .filter(Boolean)
          .slice(0, CUSTOM_BLOCK_LIMIT)
        : [];
      loaded.clicker.clicks = Number.isFinite(Number(loaded.clicker.clicks))
        ? Math.max(0, Math.min(CLICKER_GOAL, Math.floor(Number(loaded.clicker.clicks))))
        : 0;
      loaded.clicker.completedAt = typeof loaded.clicker.completedAt === "string" ? loaded.clicker.completedAt : "";
      loaded.clicker.claimedRewards = Array.isArray(loaded.clicker.claimedRewards)
        ? [...new Set(loaded.clicker.claimedRewards
          .map((milestone) => Number(milestone))
          .filter((milestone) => Number.isInteger(milestone) && milestone > 0 && milestone <= CLICKER_GOAL && milestone % CLICKER_REWARD_STEP === 0))]
        : [];
      delete loaded.clicker.leaderboard;
      loaded.leaderboard = Array.isArray(loaded.leaderboard)
        ? loaded.leaderboard
          .filter((entry) => entry && entry.type !== "bot")
          .map((entry, index) => ({
            id: typeof entry.id === "string" && entry.id ? entry.id : createLeaderboardId(index),
            type: entry.type === "developer" ? "developer" : "player",
            playerId: typeof entry.playerId === "string" && entry.playerId ? entry.playerId.slice(0, 80) : loaded.playerId,
            name: sanitizePlayerName(entry.name) || loaded.playerName,
            adminLevel: normalizeAdminLevel(entry.adminLevel === undefined ? (entry.admin ? 1 : 0) : entry.adminLevel),
            admin: normalizeAdminLevel(entry.adminLevel === undefined ? (entry.admin ? 1 : 0) : entry.adminLevel) > 0,
            score: Number.isFinite(Number(entry.score)) ? Math.max(0, Math.floor(Number(entry.score))) : 0,
            date: typeof entry.date === "string" ? entry.date : "",
            lines: Number.isFinite(Number(entry.lines)) ? Math.max(0, Math.floor(Number(entry.lines))) : 0,
            blocks: Number.isFinite(Number(entry.blocks)) ? Math.max(0, Math.floor(Number(entry.blocks))) : 0,
            coins: Number.isFinite(Number(entry.coins)) ? Math.max(0, Math.floor(Number(entry.coins))) : 0,
            difficulty: typeof entry.difficulty === "string" && entry.difficulty in DIFFICULTIES ? entry.difficulty : "normal",
            banned: isActiveBan(entry),
            banExpiresAt: typeof entry.banExpiresAt === "string" ? entry.banExpiresAt : "",
            banReason: sanitizeAdminReason(entry.banReason),
            reported: Boolean(entry.reported)
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 20)
        : [];
      refreshLeaderboardReports(loaded.leaderboard);
      loaded.events[JULY_EVENT_ID].score = Number.isFinite(Number(loaded.events[JULY_EVENT_ID].score))
        ? Math.max(0, Math.floor(Number(loaded.events[JULY_EVENT_ID].score)))
        : 0;
      if (Array.isArray(loaded.events[JULY_EVENT_ID].claimedGoals)) {
        const validGoals = new Set(JULY_EVENT_GOALS.map((goal) => goal.score));
        loaded.events[JULY_EVENT_ID].claimedGoals = [...new Set(loaded.events[JULY_EVENT_ID].claimedGoals
          .map((goalScore) => Number(goalScore))
          .filter((goalScore) => validGoals.has(goalScore)))];
      } else if (loaded.events[JULY_EVENT_ID].rewardClaimed) {
        loaded.events[JULY_EVENT_ID].claimedGoals = [JULY_EVENT_GOALS[0].score];
      } else {
        loaded.events[JULY_EVENT_ID].claimedGoals = [];
      }
      loaded.events[JULY_EVENT_ID].claimedAt = typeof loaded.events[JULY_EVENT_ID].claimedAt === "string"
        ? loaded.events[JULY_EVENT_ID].claimedAt
        : "";
      loaded.events[WINTER_EVENT_ID].score = Number.isFinite(Number(loaded.events[WINTER_EVENT_ID].score))
        ? Math.max(0, Math.floor(loaded.events[WINTER_EVENT_ID].score))
        : 0;
      const validWinterGoals = new Set(WINTER_EVENT_GOALS.map((goal) => goal.score));
      loaded.events[WINTER_EVENT_ID].claimedGoals = Array.isArray(loaded.events[WINTER_EVENT_ID].claimedGoals)
        ? [...new Set(loaded.events[WINTER_EVENT_ID].claimedGoals
          .map((goalScore) => Number(goalScore))
          .filter((goalScore) => validWinterGoals.has(goalScore)))]
        : [];
      loaded.events[WINTER_EVENT_ID].claimedAt = typeof loaded.events[WINTER_EVENT_ID].claimedAt === "string"
        ? loaded.events[WINTER_EVENT_ID].claimedAt
        : "";
      loaded.ownedMaterials = Array.isArray(loaded.ownedMaterials) ? loaded.ownedMaterials.filter((id) => materialIds.has(id)) : ["neon"];
      if (!loaded.customSkinData) {
        loaded.ownedMaterials = loaded.ownedMaterials.filter((id) => id !== "custom");
      }
      if (!loaded.ownedMaterials.includes("neon")) {
        loaded.ownedMaterials.unshift("neon");
      }
      loaded.selectedMaterial = materialIds.has(loaded.selectedMaterial) && loaded.ownedMaterials.includes(loaded.selectedMaterial) ? loaded.selectedMaterial : "neon";
      return loaded;
    } catch (error) {
      return defaults;
    }
  }

  function saveGame() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  }

  function readStoredSave() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch (error) {
      return {};
    }
  }

  function currentLanguageCode() {
    return Object.prototype.hasOwnProperty.call(I18N, save.settings.language) ? save.settings.language : "ru";
  }

  function languageMeta(code = currentLanguageCode()) {
    return LANGUAGES.find((language) => language.code === code) || LANGUAGES[0];
  }

  function t(key, replacements = {}) {
    const dictionary = I18N[currentLanguageCode()] || I18N.ru;
    const fallback = I18N.ru[key] || key;
    let value = dictionary[key] || fallback;

    Object.entries(replacements).forEach(([name, replacement]) => {
      value = value.split(`{${name}}`).join(String(replacement));
    });

    return value;
  }

  function sanitizeOnlineLeaderboardUrl(value) {
    const raw = String(value || "").trim();
    if (!raw) {
      return "";
    }

    try {
      const url = new URL(raw.replace(/\.json$/i, ""));
      const host = url.hostname.toLowerCase();
      const isFirebaseHost = host.endsWith(".firebaseio.com") || host.endsWith(".firebasedatabase.app");
      if (url.protocol !== "https:" || !isFirebaseHost) {
        return "";
      }
      url.hash = "";
      url.search = "";
      return url.href.replace(/\/+$/, "");
    } catch (error) {
      return "";
    }
  }

  function onlineLeaderboardBaseUrl() {
    return sanitizeOnlineLeaderboardUrl(ONLINE_LEADERBOARD_URL || save.onlineLeaderboardUrl);
  }

  function onlineLeaderboardEndpoint() {
    const base = onlineLeaderboardBaseUrl();
    if (!base) {
      return "";
    }

    const url = new URL(base);
    const hasPath = url.pathname && url.pathname !== "/";
    const endpoint = hasPath ? base : `${base}/${ONLINE_LEADERBOARD_PATH}`;
    return `${endpoint}.json`;
  }

  function isOnlineLeaderboardEnabled() {
    return Boolean(onlineLeaderboardEndpoint());
  }

  async function fetchWithTimeout(url, options = {}) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), ONLINE_LEADERBOARD_TIMEOUT_MS);
    try {
      return await fetch(url, {
        cache: "no-store",
        ...options,
        signal: controller.signal
      });
    } finally {
      window.clearTimeout(timer);
    }
  }

  function achievementCopy(id) {
    const original = ACHIEVEMENTS.find((achievement) => achievement.id === id) || {};
    return {
      title: t(`achievement.${id}.title`) || original.title || id,
      detail: t(`achievement.${id}.detail`) || original.detail || id
    };
  }

  function buildLanguageOptions() {
    if (!dom.languageSelect) {
      return;
    }
    dom.languageSelect.innerHTML = "";
    LANGUAGES.forEach((language) => {
      const option = document.createElement("option");
      option.value = language.code;
      option.textContent = language.name;
      dom.languageSelect.appendChild(option);
    });
  }

  function applyTranslations() {
    document.documentElement.lang = currentLanguageCode();
    document.title = t("app.title");

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
      element.setAttribute("aria-label", t(element.dataset.i18nAria));
    });
  }

  function formatNumber(value) {
    const locale = languageMeta().locale;
    return Math.max(0, Math.round(value)).toLocaleString(locale);
  }

  function localDateKey(offsetDays = 0) {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    return localDateKeyFor(date);
  }

  function localDateKeyFor(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function isWinterCalendarDateKey(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year
      && date.getMonth() === month - 1
      && date.getDate() === day
      && date >= WINTER_CALENDAR_START
      && date < WINTER_CALENDAR_END;
  }

  function createLeaderboardId(seed = "") {
    return `lb-${Date.now().toString(36)}-${String(seed)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function sanitizePlayerName(value) {
    return String(value || "")
      .replace(/[\u0000-\u001f\u007f]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 24);
  }

  function normalizeAdminLevel(value) {
    const level = Number.isFinite(Number(value)) ? Math.floor(Number(value)) : 0;
    return Math.max(0, Math.min(3, level));
  }

  function sanitizeAdminReason(value) {
    return String(value || "")
      .replace(/[\u0000-\u001f\u007f]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 240);
  }

  function isActiveBan(profile) {
    if (!profile || !profile.banned) {
      return false;
    }
    const expiresAt = typeof profile.banExpiresAt === "string" ? Date.parse(profile.banExpiresAt) : NaN;
    return !Number.isFinite(expiresAt) || expiresAt > Date.now();
  }

  function randomFrom(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function parseChanceValue(value) {
    return Number(String(value).trim().replace(",", "."));
  }

  function sanitizeCustomBlockChance(value, fallback = CUSTOM_BLOCK_CHANCE_DEFAULT) {
    const parsed = parseChanceValue(value);
    const safe = Number.isFinite(parsed) ? parsed : fallback;
    const rounded = Math.round(safe * 10) / 10;
    return Math.min(CUSTOM_BLOCK_CHANCE_MAX, Math.max(CUSTOM_BLOCK_CHANCE_MIN, rounded));
  }

  function readCustomBlockChanceInput() {
    const rawValue = dom.customBlockChanceInput ? dom.customBlockChanceInput.value : CUSTOM_BLOCK_CHANCE_DEFAULT;
    const parsed = parseChanceValue(rawValue);
    if (!Number.isFinite(parsed) || parsed < CUSTOM_BLOCK_CHANCE_MIN || parsed > CUSTOM_BLOCK_CHANCE_MAX) {
      return null;
    }
    return sanitizeCustomBlockChance(parsed);
  }

  function formatCustomBlockChance(value) {
    return sanitizeCustomBlockChance(value).toLocaleString(languageMeta().locale, {
      maximumFractionDigits: 1
    });
  }

  function customBlockChanceInputValue(value) {
    const chance = sanitizeCustomBlockChance(value);
    return Number.isInteger(chance) ? String(chance) : chance.toFixed(1);
  }

  function createShapeData(id, cells) {
    const normalized = normalizeCustomBlockCells(cells);
    const width = Math.max(...normalized.map((cell) => cell[0])) + 1;
    const height = Math.max(...normalized.map((cell) => cell[1])) + 1;
    return { id, cells: normalized, width, height };
  }

  function normalizeCustomBlockCells(cells) {
    if (!Array.isArray(cells)) {
      return [];
    }

    const parsed = cells
      .map((cell) => {
        if (Array.isArray(cell)) {
          return [Number(cell[0]), Number(cell[1])];
        }
        return [Number(cell && cell.x), Number(cell && cell.y)];
      })
      .filter(([x, y]) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0);

    if (!parsed.length) {
      return [];
    }

    const minX = Math.min(...parsed.map(([x]) => x));
    const minY = Math.min(...parsed.map(([, y]) => y));
    const unique = new Map();
    parsed.forEach(([x, y]) => {
      const cell = [x - minX, y - minY];
      unique.set(`${cell[0]}:${cell[1]}`, cell);
    });

    return [...unique.values()].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  }

  function sanitizeCustomBlock(block, index = "") {
    const cells = normalizeCustomBlockCells(block && block.cells);
    const outsideBuilderGrid = cells.some(([x, y]) => x >= CUSTOM_BLOCK_GRID_SIZE || y >= CUSTOM_BLOCK_GRID_SIZE);
    if (!cells.length || cells.length > CUSTOM_BLOCK_MAX_CELLS || outsideBuilderGrid) {
      return null;
    }

    const id = typeof block.id === "string" && block.id.startsWith("custom-block-")
      ? block.id
      : createCustomBlockId(index);
    return {
      id,
      cells,
      chance: sanitizeCustomBlockChance(block.chance),
      createdAt: typeof block.createdAt === "string" ? block.createdAt : localDateKey()
    };
  }

  function createCustomBlockId(seed = "") {
    return `custom-block-${Date.now().toString(36)}-${String(seed)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function customBlockSignature(cells) {
    return normalizeCustomBlockCells(cells).map(([x, y]) => `${x}:${y}`).join("|");
  }

  function shapeDataById(shapeId) {
    if (SHAPE_DATA[shapeId]) {
      return SHAPE_DATA[shapeId];
    }
    const customBlock = Array.isArray(save.customBlocks)
      ? save.customBlocks.find((block) => block.id === shapeId)
      : null;
    return customBlock ? createShapeData(customBlock.id, customBlock.cells) : null;
  }

  function currentShapePool() {
    const config = difficultyConfig();
    const customIds = Array.isArray(save.customBlocks) ? save.customBlocks.map((block) => block.id) : [];
    return [...config.pool, ...customIds].filter((shapeId, index, list) => {
      return list.indexOf(shapeId) === index && Boolean(shapeDataById(shapeId));
    });
  }

  function randomCustomShapeIdByChance() {
    const customBlocks = Array.isArray(save.customBlocks)
      ? save.customBlocks.filter((block) => block && shapeDataById(block.id))
      : [];
    if (!customBlocks.length) {
      return "";
    }

    const totalChance = customBlocks.reduce((sum, block) => sum + sanitizeCustomBlockChance(block.chance), 0);
    if (totalChance <= 0) {
      return "";
    }

    const scale = totalChance > CUSTOM_BLOCK_CHANCE_MAX ? CUSTOM_BLOCK_CHANCE_MAX / totalChance : 1;
    const roll = Math.random() * 100;
    let cursor = 0;
    for (const block of customBlocks) {
      cursor += sanitizeCustomBlockChance(block.chance) * scale;
      if (roll < cursor) {
        return block.id;
      }
    }
    return "";
  }

  function randomShapeId() {
    return randomCustomShapeIdByChance() || randomFrom(difficultyConfig().pool);
  }

  function createPiece(shapeId) {
    const shape = shapeDataById(shapeId) || SHAPE_DATA.single;
    return {
      uid: `piece-${pieceSerial++}`,
      shapeId: shape.id,
      cells: shape.cells.map(([x, y]) => ({ x, y })),
      width: shape.width,
      height: shape.height,
      color: randomFrom(COLORS),
      material: selectedMaterialId(),
      used: false
    };
  }

  function difficultyConfig() {
    return DIFFICULTIES[state.difficulty] || DIFFICULTIES.normal;
  }

  function selectedMaterialId() {
    if (save.selectedMaterial === "custom" && !hasCustomSkin()) {
      return "neon";
    }
    return BLOCK_MATERIALS.some((material) => material.id === save.selectedMaterial) ? save.selectedMaterial : "neon";
  }

  function isMaterialOwned(id) {
    if (id === "custom") {
      return hasCustomSkin();
    }
    return save.ownedMaterials.includes(id);
  }

  function hasCustomSkin() {
    return typeof save.customSkinData === "string" && save.customSkinData.startsWith("data:image/");
  }

  function customSkinCssValue() {
    return hasCustomSkin() ? `url(${save.customSkinData})` : "none";
  }

  function isDeveloperFreeShop() {
    return Boolean(save.developerUnlocked && save.devOverrides && save.devOverrides.freeShop);
  }

  function customSkinPrice() {
    return isDeveloperFreeShop() ? 0 : CUSTOM_SKIN_PRICE;
  }

  function init() {
    state.difficulty = save.settings.difficulty in DIFFICULTIES ? save.settings.difficulty : "normal";
    save.settings.language = Object.prototype.hasOwnProperty.call(I18N, save.settings.language) ? save.settings.language : "ru";
    if (!save.playerName) {
      save.playerName = `${t("leaderboard.player")} ${Math.floor(1000 + Math.random() * 9000)}`;
    }
    if (save.playerName && !save.leaderboard.some((entry) => entry.playerId === save.playerId && entry.type === "player")) {
      ensureLocalLeaderboardProfile();
      saveGame();
    }
    canvasContext = dom.particleCanvas ? dom.particleCanvas.getContext("2d") : null;
    updatePerformanceMode();
    setupLanguageSync();
    buildLanguageOptions();
    applyTranslations();
    buildBoard();
    resizeParticleCanvas();
    bindEvents();
    updateAllStaticUi();
    startWinterEventTicker();
    startUpdatesTicker();
    renderPieces();
    syncBoard();
    openMainMenu();
    showWinterCalendarOnEntry();
    showStatus(t("status.ready"));
    checkAchievements();
  }

  function buildBoard() {
    dom.board.innerHTML = "";
    cellEls = [];

    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let col = 0; col < BOARD_SIZE; col += 1) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.dataset.row = String(row);
        cell.dataset.col = String(col);
        cell.dataset.index = String(indexFor(row, col));
        cell.setAttribute("role", "gridcell");
        dom.board.appendChild(cell);
        cellEls.push(cell);
      }
    }
  }

  function bindEvents() {
    dom.openMenuButton.addEventListener("click", () => openMainMenu());
    dom.playButton.addEventListener("click", handlePlay);
    dom.pauseButton.addEventListener("click", togglePause);
    dom.restartButton.addEventListener("click", () => startNewGame());
    dom.resumeButton.addEventListener("click", resumeGame);
    dom.pauseRestartButton.addEventListener("click", () => startNewGame());
    dom.pauseMenuButton.addEventListener("click", () => openMainMenu());
    dom.gameOverRestartButton.addEventListener("click", () => startNewGame());
    dom.gameOverMenuButton.addEventListener("click", () => openMainMenu());
    dom.gameOverStatsButton.addEventListener("click", () => openStats("gameOverModal"));
    dom.settingsButton.addEventListener("click", () => openSettings("mainMenu"));
    if (dom.eventButton) {
      dom.eventButton.addEventListener("click", () => openWinterEvent("mainMenu"));
    }
    if (dom.updatesButton) {
      dom.updatesButton.addEventListener("click", () => openUpdates("mainMenu"));
    }
    if (dom.shopButton) {
      dom.shopButton.addEventListener("click", () => openShop("mainMenu"));
    }
    if (dom.clickerButton) {
      dom.clickerButton.addEventListener("click", () => openClicker("mainMenu"));
    }
    if (dom.leaderboardButton) {
      dom.leaderboardButton.addEventListener("click", () => openLeaderboard("mainMenu"));
    }
    if (dom.leaderboardTabs) {
      dom.leaderboardTabs.addEventListener("click", handleLeaderboardTabClick);
    }
    if (dom.leaderboardSearchInput) {
      dom.leaderboardSearchInput.addEventListener("input", () => {
        state.leaderboardSearchQuery = dom.leaderboardSearchInput.value;
        state.selectedLeaderboardId = "";
        updateLeaderboardUi();
      });
    }
    if (dom.leaderboardList) {
      dom.leaderboardList.addEventListener("click", handleLeaderboardClick);
    }
    if (dom.leaderboardDetail) {
      dom.leaderboardDetail.addEventListener("click", handleLeaderboardDetailClick);
    }
    if (dom.clickerCircle) {
      dom.clickerCircle.addEventListener("click", handleClickerClick);
    }
    if (dom.developerButton) {
      dom.developerButton.addEventListener("click", () => openDeveloperEntry("mainMenu"));
    }
    dom.statsButton.addEventListener("click", () => openStats("mainMenu"));
    dom.achievementsButton.addEventListener("click", () => openAchievements("mainMenu"));
    dom.dailyButton.addEventListener("click", () => openDaily("mainMenu"));
    dom.claimDailyButton.addEventListener("click", claimDailyReward);
    if (dom.winterCalendarClaimButton) {
      dom.winterCalendarClaimButton.addEventListener("click", claimWinterCalendarReward);
    }
    if (dom.claimEventButton) {
      dom.claimEventButton.addEventListener("click", () => claimWinterEventRewards());
    }
    if (dom.eventGoals) {
      dom.eventGoals.addEventListener("click", handleWinterEventGoalClick);
    }
    dom.board.addEventListener("click", handleGoldenBlockClick);
    dom.board.addEventListener("keydown", handleGoldenBlockKeydown);
    dom.muteButton.addEventListener("click", toggleSound);
    if (dom.settingsSoundButton) {
      dom.settingsSoundButton.addEventListener("click", toggleSound);
    }
    dom.difficultyControls.addEventListener("click", handleDifficultyClick);
    if (dom.languageSelect) {
      dom.languageSelect.addEventListener("change", handleLanguageChange);
    }
    materialShopTargets().forEach((shop) => {
      shop.addEventListener("click", handleMaterialClick);
    });
    if (dom.customSkinInput) {
      dom.customSkinInput.addEventListener("change", handleCustomSkinFileChange);
    }
    if (dom.developerUnlockButton) {
      dom.developerUnlockButton.addEventListener("click", unlockDeveloperMode);
    }
    if (dom.developerCodeInput) {
      dom.developerCodeInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          unlockDeveloperMode();
        }
      });
    }
    if (dom.devSetScoreButton) {
      dom.devSetScoreButton.addEventListener("click", applyDeveloperScore);
    }
    if (dom.devSetHighScoreButton) {
      dom.devSetHighScoreButton.addEventListener("click", applyDeveloperHighScore);
    }
    if (dom.devSetCoinsButton) {
      dom.devSetCoinsButton.addEventListener("click", applyDeveloperCoins);
    }
    if (dom.devApplyMaterialButton) {
      dom.devApplyMaterialButton.addEventListener("click", applyDeveloperMaterial);
    }
    if (dom.devUnlockMaterialsButton) {
      dom.devUnlockMaterialsButton.addEventListener("click", unlockDeveloperMaterials);
    }
    if (dom.devClearBoardButton) {
      dom.devClearBoardButton.addEventListener("click", clearDeveloperBoard);
    }
    if (dom.devNewPiecesButton) {
      dom.devNewPiecesButton.addEventListener("click", generateDeveloperPieces);
    }
    if (dom.devSpawnGoldButton) {
      dom.devSpawnGoldButton.addEventListener("click", spawnDeveloperGoldBlock);
    }
    if (dom.devCustomBlockButton) {
      dom.devCustomBlockButton.addEventListener("click", () => openCustomBlockBuilder("developerModal"));
    }
    if (dom.customBlockGrid) {
      dom.customBlockGrid.addEventListener("click", handleCustomBlockGridClick);
    }
    if (dom.customBlockPublishButton) {
      dom.customBlockPublishButton.addEventListener("click", publishCustomBlock);
    }
    if (dom.customBlockClearButton) {
      dom.customBlockClearButton.addEventListener("click", clearCustomBlockDraft);
    }
    if (dom.customBlockChanceInput) {
      dom.customBlockChanceInput.addEventListener("change", normalizeCustomBlockChanceField);
    }
    if (dom.devSaveOnlineUrlButton) {
      dom.devSaveOnlineUrlButton.addEventListener("click", applyDeveloperOnlineLeaderboardUrl);
    }
    if (dom.devOnlineUrlInput) {
      dom.devOnlineUrlInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          applyDeveloperOnlineLeaderboardUrl();
        }
      });
    }
    if (dom.devLeaderboardToggle) {
      dom.devLeaderboardToggle.addEventListener("click", () => toggleDeveloperOverride("leaderboardUnlocked"));
    }
    if (dom.devFreeShopToggle) {
      dom.devFreeShopToggle.addEventListener("click", () => toggleDeveloperOverride("freeShop"));
    }

    document.querySelectorAll("[data-close-modal]").forEach((button) => {
      button.addEventListener("click", () => closeModalWithReturn(button.dataset.closeModal));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        const activeModal = getActiveModalId();
        if (activeModal && activeModal !== "mainMenu" && activeModal !== "gameOverModal") {
          closeModalWithReturn(activeModal);
          return;
        }
        if (state.running && !state.gameOver) {
          togglePause();
        }
      }
    });

    document.addEventListener("pointerdown", () => {
      if (save.settings.sound) {
        ensureAudio();
      }
    }, { once: true });

    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("beforeunload", flushClickerSave);
    window.addEventListener("storage", handleStorageSync);
    window.addEventListener("online", () => refreshOnlineLeaderboard(true));
  }

  function isCoarseCompactViewport() {
    return Boolean(
      window.matchMedia
      && window.matchMedia("(pointer: coarse)").matches
      && window.matchMedia("(max-width: 1100px)").matches
    );
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function shouldUseLiteMode() {
    const memory = Number(navigator.deviceMemory || 0);
    const lowMemory = memory > 0 && memory <= 4 && window.matchMedia && window.matchMedia("(max-width: 1200px)").matches;
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);
    const mobileDevice = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
    return prefersReducedMotion() || saveData || isCoarseCompactViewport() || lowMemory || mobileDevice;
  }

  function updatePerformanceMode() {
    const lite = shouldUseLiteMode();
    state.performanceLite = lite;
    document.body.classList.toggle("performance-lite", lite);

    if (lite) {
      stopParticles();
    }
  }

  function handleViewportChange() {
    if (resizeFrame) {
      return;
    }

    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0;
      updatePerformanceMode();
      resizeParticleCanvas();
    });
  }

  function handlePlay() {
    if (state.running && !state.gameOver && state.paused) {
      resumeGame();
      return;
    }

    startNewGame();
  }

  function startNewGame() {
    const currentProfile = effectivePlayerAdminProfile(save.playerId);
    if (isActiveBan(currentProfile)) {
      showToast(t("leaderboard.banned"), t("admin.bannedMessage", {
        reason: currentProfile.banReason || t("leaderboard.banned")
      }));
      playSound("error");
      return;
    }

    clearAllModals();
    clearPreview();
    clearDrag();
    state.board = createEmptyBoard();
    state.pieces = [];
    state.score = 0;
    state.linesThisGame = 0;
    state.blocksThisGame = 0;
    state.running = true;
    state.paused = false;
    state.busy = false;
    state.gameOver = false;
    state.coinMilestonesAwarded = 0;
    state.goldenBlockIndex = -1;
    state.difficulty = save.settings.difficulty in DIFFICULTIES ? save.settings.difficulty : "normal";
    save.gamesPlayed += 1;
    saveGame();
    syncBoard();
    spawnGoldenBlock();
    generatePieces();
    updateScoreDisplays(false);
    updateAllStaticUi();
    applyBankedDailyBonus();
    showStatus(t("status.newGame"));
    playSound("start");
    checkAchievements();
    checkGameOver();
  }

  function ensureLocalLeaderboardProfile() {
    if (!save.playerName) {
      return null;
    }

    const existing = save.leaderboard.find((entry) => entry.playerId === save.playerId && entry.type === "player");
    if (existing) {
      return existing;
    }

    const profile = {
      id: createLeaderboardId(),
      playerId: save.playerId,
      name: save.playerName,
      adminLevel: normalizeAdminLevel(save.adminLevel),
      type: "player",
      score: 0,
      date: localDateKey(),
      lines: 0,
      blocks: 0,
      coins: save.coins,
      difficulty: save.settings.difficulty,
      banned: false,
      banExpiresAt: "",
      banReason: "",
      admin: normalizeAdminLevel(save.adminLevel) > 0,
      reported: false
    };
    save.leaderboard.push(profile);
    return profile;
  }

  function togglePause() {
    if (!state.running || state.gameOver) {
      return;
    }

    if (state.paused) {
      resumeGame();
    } else {
      pauseGame();
    }
  }

  function pauseGame() {
    if (!state.running || state.gameOver) {
      return;
    }
    state.paused = true;
    clearDrag();
    openModal("pauseModal");
    updatePauseButton();
    showStatus(t("status.paused"));
  }

  function resumeGame() {
    if (!state.running || state.gameOver) {
      return;
    }
    state.paused = false;
    clearAllModals();
    updatePauseButton();
    showStatus(t("status.go"));
  }

  function updatePauseButton() {
    dom.pauseButton.textContent = state.paused ? t("top.resume") : t("top.pause");
  }

  function openMainMenu() {
    if (state.running && !state.gameOver) {
      state.paused = true;
      updatePauseButton();
      clearDrag();
    }

    modalBackTarget = null;
    clearAllModals();
    updateMenuUi();
    dom.modals.mainMenu.classList.add("active");
  }

  function openSettings(backTarget) {
    updateSettingsUi();
    openModal("settingsModal", backTarget);
  }

  function openShop(backTarget) {
    updateShopUi();
    openModal("shopModal", backTarget);
  }

  function openLeaderboard(backTarget) {
    refreshOnlineLeaderboard(true);
    updateLeaderboardUi();
    openModal("leaderboardModal", backTarget);
  }

  function openClicker(backTarget) {
    if (!isTopsReleased()) {
      showToast(t("menu.clicker"), t("clicker.locked"));
      playSound("error");
      return;
    }

    updateClickerUi();
    openModal("clickerModal", backTarget);
  }

  function openDeveloperEntry(backTarget) {
    if (save.developerUnlocked) {
      openDeveloperPanel(backTarget);
      return;
    }

    if (dom.developerCodeInput) {
      dom.developerCodeInput.value = "";
    }
    openModal("developerLoginModal", backTarget);
    if (dom.developerCodeInput) {
      window.setTimeout(() => dom.developerCodeInput.focus(), 80);
    }
  }

  function openDeveloperPanel(backTarget) {
    updateDeveloperUi();
    openModal("developerModal", backTarget);
  }

  function openWinterEvent(backTarget) {
    updateWinterEventUi();
    openModal("eventModal", backTarget);
  }

  function openUpdates(backTarget) {
    updateUpdatesUi();
    openModal("updatesModal", backTarget);
  }

  function openStats(backTarget) {
    updateStatsUi();
    openModal("statsModal", backTarget);
  }

  function openAchievements(backTarget) {
    renderAchievements();
    openModal("achievementsModal", backTarget);
  }

  function openDaily(backTarget) {
    updateDailyUi();
    openModal("dailyModal", backTarget);
  }

  function openModal(id, backTarget = null) {
    clearAllModals();
    modalBackTarget = backTarget;
    if (dom.modals[id]) {
      dom.modals[id].classList.add("active");
    }
  }

  function closeModalWithReturn(id) {
    if (id === "clickerModal") {
      flushClickerSave();
    }

    if (dom.modals[id]) {
      dom.modals[id].classList.remove("active");
    }

    const target = modalBackTarget;
    modalBackTarget = null;

    if (target === "mainMenu") {
      openMainMenu();
    } else if (target === "gameOverModal") {
      updateGameOverUi();
      openModal("gameOverModal");
    } else if (target === "developerModal") {
      openDeveloperPanel("mainMenu");
    } else if (!state.running && !state.gameOver) {
      openMainMenu();
    }
  }

  function clearAllModals() {
    Object.values(dom.modals).forEach((modal) => {
      if (modal) {
        modal.classList.remove("active");
      }
    });
  }

  function getActiveModalId() {
    const activeEntry = Object.entries(dom.modals).find(([, modal]) => modal && modal.classList.contains("active"));
    return activeEntry ? activeEntry[0] : "";
  }

  function generatePieces() {
    const shapePool = currentShapePool();
    state.pieces = Array.from({ length: 3 }, () => createPiece(randomShapeId()));

    const hasGeneratedMove = state.pieces.some((piece) => canPieceFitAnywhere(piece));
    const fittingShapeIds = shapePool.filter((shapeId) => canShapeFitAnywhere(shapeDataById(shapeId)));

    if (!hasGeneratedMove && fittingShapeIds.length > 0) {
      state.pieces[Math.floor(Math.random() * state.pieces.length)] = createPiece(randomFrom(fittingShapeIds));
    }

    renderPieces();
    showStatus(t("status.blocksReady"));
  }

  function renderPieces() {
    if (!dom.pieceTray) {
      return;
    }

    dom.pieceTray.innerHTML = "";

    for (let index = 0; index < 3; index += 1) {
      const piece = state.pieces[index];
      const slot = document.createElement("div");
      slot.className = `piece-slot${!piece || piece.used ? " used" : ""}`;
      slot.dataset.index = String(index);

      if (piece && !piece.used) {
        const pieceEl = createPieceElement(piece, index);
        pieceEl.addEventListener("pointerdown", (event) => startDrag(event, index));
        slot.appendChild(pieceEl);
      }

      dom.pieceTray.appendChild(slot);
    }
  }

  function createPieceElement(piece, index) {
    const largestSide = Math.max(piece.width, piece.height);
    const minCellSize = largestSide >= 7 ? 12 : largestSide >= 6 ? 14 : 18;
    const previewCellSize = largestSide >= 7 ? 13 : largestSide >= 6 ? 16 : 0;
    const minGap = largestSide >= 7 ? 3 : 4;
    const minPadding = largestSide >= 7 ? 8 : 12;
    const pieceEl = document.createElement("div");
    pieceEl.className = "piece";
    pieceEl.dataset.index = String(index);
    pieceEl.dataset.material = piece.material || selectedMaterialId();
    pieceEl.style.setProperty("--cols", String(piece.width));
    pieceEl.style.setProperty("--rows", String(piece.height));
    pieceEl.style.setProperty("--piece-color", piece.color);
    pieceEl.style.gap = `${minGap}px`;
    pieceEl.style.padding = `${Math.floor(minPadding / 2)}px`;
    if (previewCellSize > 0) {
      pieceEl.style.setProperty("--piece-cell", `${previewCellSize}px`);
    }
    if ((piece.material || selectedMaterialId()) === "custom") {
      pieceEl.style.setProperty("--skin-image", customSkinCssValue());
    }
    pieceEl.style.gridTemplateColumns = `repeat(${piece.width}, var(--piece-cell, 28px))`;
    pieceEl.style.gridTemplateRows = `repeat(${piece.height}, var(--piece-cell, 28px))`;
    pieceEl.style.minWidth = `${piece.width * minCellSize + Math.max(0, piece.width - 1) * minGap + minPadding}px`;
    pieceEl.style.minHeight = `${piece.height * minCellSize + Math.max(0, piece.height - 1) * minGap + minPadding}px`;

    const occupied = new Set(piece.cells.map((cell) => `${cell.x},${cell.y}`));
    for (let y = 0; y < piece.height; y += 1) {
      for (let x = 0; x < piece.width; x += 1) {
        const cell = document.createElement("span");
        cell.className = `piece-cell ${occupied.has(`${x},${y}`) ? "filled" : "empty"}`;
        cell.style.display = "block";
        cell.style.width = "var(--piece-cell, 28px)";
        cell.style.height = "var(--piece-cell, 28px)";
        cell.style.minWidth = `${minCellSize}px`;
        cell.style.minHeight = `${minCellSize}px`;
        if (occupied.has(`${x},${y}`)) {
          cell.style.backgroundColor = piece.color;
        }
        pieceEl.appendChild(cell);
      }
    }

    return pieceEl;
  }

  function startDrag(event, pieceIndex) {
    if (!state.running || state.paused || state.busy || state.gameOver) {
      return;
    }

    const piece = state.pieces[pieceIndex];
    if (!piece || piece.used) {
      return;
    }

    event.preventDefault();
    ensureAudio();

    const source = event.currentTarget;
    const sourceRect = source.getBoundingClientRect();
    const cellWidth = sourceRect.width / piece.width;
    const cellHeight = sourceRect.height / piece.height;
    const grabX = clamp(Math.floor((event.clientX - sourceRect.left) / cellWidth), 0, piece.width - 1);
    const grabY = clamp(Math.floor((event.clientY - sourceRect.top) / cellHeight), 0, piece.height - 1);
    const ghost = source.cloneNode(true);

    ghost.classList.add("drag-ghost");
    ghost.style.width = `${sourceRect.width}px`;
    ghost.style.height = `${sourceRect.height}px`;
    ghost.style.setProperty("--piece-color", piece.color);
    document.body.appendChild(ghost);
    source.classList.add("drag-source");
    if (source.setPointerCapture) {
      source.setPointerCapture(event.pointerId);
    }

    state.drag = {
      piece,
      pieceIndex,
      source,
      ghost,
      offsetX: event.clientX - sourceRect.left,
      offsetY: event.clientY - sourceRect.top,
      grabX,
      grabY,
      boardRect: dom.board.getBoundingClientRect(),
      row: -1,
      col: -1,
      valid: false,
      pointerX: event.clientX,
      pointerY: event.clientY,
      frame: 0,
      anchorKey: "",
      previewKey: ""
    };

    updateDragPosition(state.drag, event.clientX, event.clientY);
    window.addEventListener("pointermove", moveDrag, { passive: false });
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", cancelDrag);
  }

  function moveDrag(event) {
    if (!state.drag) {
      return;
    }

    event.preventDefault();
    const drag = state.drag;
    drag.pointerX = event.clientX;
    drag.pointerY = event.clientY;

    if (!drag.frame) {
      drag.frame = requestAnimationFrame(flushDragMove);
    }
  }

  function flushDragMove() {
    const drag = state.drag;
    if (!drag) {
      return;
    }

    drag.frame = 0;
    updateDragPosition(drag, drag.pointerX, drag.pointerY);
  }

  function updateDragPosition(drag, clientX, clientY) {
    drag.ghost.style.transform = `translate3d(${clientX - drag.offsetX}px, ${clientY - drag.offsetY}px, 0)`;

    const anchor = getBoardAnchor(clientX, clientY, drag);
    const anchorKey = `${anchor.row}:${anchor.col}`;
    const valid = drag.anchorKey === anchorKey ? drag.valid : canPlacePiece(drag.piece, anchor.row, anchor.col);
    const previewKey = `${anchor.row}:${anchor.col}:${valid ? 1 : 0}`;

    drag.anchorKey = anchorKey;
    drag.row = anchor.row;
    drag.col = anchor.col;
    drag.valid = valid;

    if (drag.previewKey !== previewKey) {
      drag.previewKey = previewKey;
      renderPreview(drag.piece, drag.row, drag.col, drag.valid);
    }
  }

  function endDrag(event) {
    if (!state.drag) {
      return;
    }

    event.preventDefault();
    const drag = state.drag;
    if (drag.frame) {
      cancelAnimationFrame(drag.frame);
      drag.frame = 0;
    }
    updateDragPosition(drag, event.clientX, event.clientY);
    const shouldPlace = drag.valid && !state.busy && !state.paused && state.running;
    const piece = drag.piece;
    const row = drag.row;
    const col = drag.col;

    clearDrag();

    if (shouldPlace) {
      placePiece(piece, drag.pieceIndex, row, col);
    } else {
      playSound("error");
    }
  }

  function cancelDrag() {
    clearDrag();
  }

  function clearDrag() {
    if (!state.drag) {
      clearPreview();
      return;
    }

    if (state.drag.source) {
      state.drag.source.classList.remove("drag-source");
    }
    if (state.drag.frame) {
      cancelAnimationFrame(state.drag.frame);
    }
    if (state.drag.ghost) {
      state.drag.ghost.remove();
    }
    state.drag = null;
    clearPreview();
    window.removeEventListener("pointermove", moveDrag);
    window.removeEventListener("pointerup", endDrag);
    window.removeEventListener("pointercancel", cancelDrag);
  }

  function getBoardAnchor(clientX, clientY, drag) {
    const rect = drag.boardRect || dom.board.getBoundingClientRect();
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    const col = Math.floor(localX / (rect.width / BOARD_SIZE)) - drag.grabX;
    const row = Math.floor(localY / (rect.height / BOARD_SIZE)) - drag.grabY;
    return { row, col };
  }

  function renderPreview(piece, row, col, valid) {
    clearPreview();
    const previewClass = valid ? "preview-ok" : "preview-bad";

    piece.cells.forEach((cell) => {
      const targetRow = row + cell.y;
      const targetCol = col + cell.x;
      if (isInside(targetRow, targetCol)) {
        const target = getCellEl(targetRow, targetCol);
        target.classList.add(previewClass);
        previewCells.push(target);
      }
    });
  }

  function clearPreview() {
    if (!previewCells.length) {
      return;
    }

    previewCells.forEach((cell) => cell.classList.remove("preview-ok", "preview-bad"));
    previewCells = [];
  }

  function placePiece(piece, pieceIndex, row, col) {
    if (!canPlacePiece(piece, row, col)) {
      playSound("error");
      return;
    }

    state.busy = true;
    clearPreview();

    const placedIndices = [];
    piece.cells.forEach((cell) => {
      const targetRow = row + cell.y;
      const targetCol = col + cell.x;
      state.board[targetRow][targetCol] = { color: piece.color, material: piece.material || selectedMaterialId() };
      placedIndices.push(indexFor(targetRow, targetCol));
    });
    if (placedIndices.includes(state.goldenBlockIndex)) {
      state.goldenBlockIndex = -1;
    }

    state.pieces[pieceIndex].used = true;
    save.totalBlocksPlaced += 1;
    state.blocksThisGame += 1;
    syncBoard(placedIndices);
    animatePlacedCells(placedIndices);
    renderPieces();
    addScore(piece.cells.length * difficultyConfig().place, t("score.piece"), getBoardCenterPoint(placedIndices));
    playSound("place");

    const clearInfo = findFullLines();
    if (clearInfo.indices.length > 0) {
      handleLineClear(clearInfo);
    } else {
      finishTurn();
    }
  }

  function clearScoreLabel(clearInfo) {
    const lines = clearInfo.rows.length + clearInfo.cols.length;
    if (lines > 1) {
      return t("score.combo", { count: lines });
    }
    return clearInfo.rows.length > 0 ? t("score.row") : t("score.column");
  }

  function handleLineClear(clearInfo) {
    const lines = clearInfo.rows.length + clearInfo.cols.length;
    const config = difficultyConfig();
    const linePoints = lines * config.line;
    const clearedBlockPoints = clearInfo.indices.length * config.place * 2;
    const comboPoints = lines > 1 ? (lines - 1) * lines * config.combo : 0;
    const total = linePoints + clearedBlockPoints + comboPoints;
    const label = clearScoreLabel(clearInfo);

    save.totalLinesCleared += lines;
    save.bestCombo = Math.max(save.bestCombo, lines);
    state.linesThisGame += lines;
    clearInfo.indices.forEach((index) => cellEls[index].classList.add("clearing"));
    spawnClearParticles(clearInfo.indices);
    addScore(total, label, getBoardCenterPoint(clearInfo.indices));
    showStatus(label);
    playSound(lines > 1 ? "combo" : "clear");

    window.setTimeout(() => {
      clearInfo.indices.forEach((index) => {
        const row = Math.floor(index / BOARD_SIZE);
        const col = index % BOARD_SIZE;
        state.board[row][col] = null;
        cellEls[index].classList.remove("clearing");
      });
      syncBoard(clearInfo.indices);
      finishTurn();
      checkAchievements();
    }, CLEAR_DELAY);
  }

  function finishTurn() {
    if (state.pieces.length > 0 && state.pieces.every((piece) => piece.used)) {
      generatePieces();
    }

    state.busy = false;
    updateRuntimeUi();
    checkAchievements();
    checkGameOver();
  }

  function canPlacePiece(piece, row, col) {
    return piece.cells.every((cell) => {
      const targetRow = row + cell.y;
      const targetCol = col + cell.x;
      return isInside(targetRow, targetCol) && state.board[targetRow][targetCol] === null;
    });
  }

  function canPieceFitAnywhere(piece) {
    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let col = 0; col < BOARD_SIZE; col += 1) {
        if (canPlacePiece(piece, row, col)) {
          return true;
        }
      }
    }
    return false;
  }

  function canShapeFitAnywhere(shape) {
    if (!shape) {
      return false;
    }
    const piece = {
      cells: shape.cells.map(([x, y]) => ({ x, y }))
    };
    return canPieceFitAnywhere(piece);
  }

  function hasAnyMove() {
    return state.pieces.some((piece) => piece && !piece.used && canPieceFitAnywhere(piece));
  }

  function checkGameOver() {
    if (!state.running || state.busy || state.gameOver) {
      return;
    }

    if (!hasAnyMove()) {
      state.gameOver = true;
      state.running = false;
      state.paused = false;
      clearDrag();
      addLeaderboardEntry(state.score, "player", {
        lines: state.linesThisGame,
        blocks: state.blocksThisGame,
        difficulty: state.difficulty,
        coins: save.coins
      });
      updateGameOverUi();
      openModal("gameOverModal");
      showStatus(t("status.gameOver"));
      playSound("gameover");
      checkAchievements();
    }
  }

  function findFullLines() {
    const rows = [];
    const cols = [];
    const indexSet = new Set();

    for (let row = 0; row < BOARD_SIZE; row += 1) {
      if (state.board[row].every(Boolean)) {
        rows.push(row);
        for (let col = 0; col < BOARD_SIZE; col += 1) {
          indexSet.add(indexFor(row, col));
        }
      }
    }

    for (let col = 0; col < BOARD_SIZE; col += 1) {
      let full = true;
      for (let row = 0; row < BOARD_SIZE; row += 1) {
        if (!state.board[row][col]) {
          full = false;
          break;
        }
      }
      if (full) {
        cols.push(col);
        for (let row = 0; row < BOARD_SIZE; row += 1) {
          indexSet.add(indexFor(row, col));
        }
      }
    }

    return { rows, cols, indices: [...indexSet] };
  }

  function syncBoard(indices = null) {
    const cellsToSync = Array.isArray(indices)
      ? indices
      : cellEls.map((_, index) => index);
    cellsToSync.forEach((index) => {
      const row = Math.floor(index / BOARD_SIZE);
      const col = index % BOARD_SIZE;
      const cell = cellEls[index];
      const block = state.board[row][col];
      cell.classList.toggle("filled", Boolean(block));
      if (block) {
        cell.style.setProperty("--cell-color", block.color);
        cell.dataset.material = block.material || "neon";
        if ((block.material || "neon") === "custom") {
          cell.style.setProperty("--skin-image", customSkinCssValue());
        } else {
          cell.style.removeProperty("--skin-image");
        }
      } else {
        cell.style.removeProperty("--cell-color");
        cell.style.removeProperty("--skin-image");
        delete cell.dataset.material;
      }
    });
    syncGoldenBlock();
  }

  function animatePlacedCells(indices) {
    if (state.performanceLite) {
      return;
    }

    indices.forEach((index, offset) => {
      const cell = cellEls[index];
      window.setTimeout(() => {
        cell.classList.add("placed");
        window.setTimeout(() => cell.classList.remove("placed"), 280);
      }, offset * 22);
    });
  }

  function addScore(points, label, point) {
    if (!points) {
      return;
    }

    const previousScore = state.score;
    const previousHigh = save.highScore;
    state.score += points;
    awardCoinsForScoreMilestones(state.score);
    addWinterEventScore(points);
    save.highScore = Math.max(save.highScore, state.score);
    saveGame();

    animateNumber(dom.scoreValue, previousScore, state.score);
    animateNumber(dom.highScoreValue, previousHigh, save.highScore);
    pulseScoreCard();
    showScorePop(points, point, label);
    updateRuntimeUi();
    checkAchievements();
  }

  function awardCoinsForScoreMilestones(score) {
    const reachedMilestones = Math.floor(score / COIN_MILESTONE_STEP);
    const newMilestones = reachedMilestones - state.coinMilestonesAwarded;
    if (newMilestones <= 0) {
      return;
    }

    const coinsEarned = newMilestones * COINS_PER_MILESTONE;
    state.coinMilestonesAwarded = reachedMilestones;
    save.coins += coinsEarned;
    const reachedScore = reachedMilestones * COIN_MILESTONE_STEP;
    showToast(t("toast.coins"), t("toast.coinsEarned", {
      amount: formatNumber(coinsEarned),
      score: formatNumber(reachedScore)
    }));
    playSound("reward");
  }

  function animateNumber(element, from, to) {
    cancelAnimationFrame(element._countFrame || 0);
    if (state.performanceLite || prefersReducedMotion() || Math.floor(from) === Math.floor(to)) {
      element.textContent = formatNumber(to);
      return;
    }

    const duration = 420;
    const start = performance.now();
    const easeOut = (value) => 1 - Math.pow(1 - value, 3);

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const value = from + (to - from) * easeOut(progress);
      element.textContent = formatNumber(value);

      if (progress < 1) {
        element._countFrame = requestAnimationFrame(tick);
      } else {
        element.textContent = formatNumber(to);
      }
    };

    element._countFrame = requestAnimationFrame(tick);
  }

  function pulseScoreCard() {
    if (state.performanceLite) {
      return;
    }

    const card = dom.scoreValue.closest(".score-card");
    card.classList.remove("score-bump");
    void card.offsetWidth;
    card.classList.add("score-bump");
    window.setTimeout(() => card.classList.remove("score-bump"), 220);
  }

  function showScorePop(points, point, label) {
    if (state.performanceLite && points < difficultyConfig().line) {
      return;
    }

    const fallback = dom.scoreValue.getBoundingClientRect();
    const x = point && typeof point.x === "number" ? point.x : fallback.left + fallback.width / 2;
    const y = point && typeof point.y === "number" ? point.y : fallback.top + fallback.height / 2;
    const pop = document.createElement("div");
    pop.className = "score-pop";
    pop.style.left = `${x}px`;
    pop.style.top = `${y}px`;
    pop.textContent = `${label ? `${label} ` : ""}+${formatNumber(points)}`;
    dom.scorePopLayer.appendChild(pop);
    window.setTimeout(() => pop.remove(), 820);
  }

  function updateScoreDisplays(animated) {
    if (animated) {
      animateNumber(dom.scoreValue, 0, state.score);
      animateNumber(dom.highScoreValue, 0, save.highScore);
    } else {
      dom.scoreValue.textContent = formatNumber(state.score);
      dom.highScoreValue.textContent = formatNumber(save.highScore);
    }
  }

  function updateWalletUi() {
    if (dom.coinsValue) {
      dom.coinsValue.textContent = formatNumber(save.coins);
    }
    if (dom.walletCoinsValue) {
      dom.walletCoinsValue.textContent = formatNumber(save.coins);
    }
    if (dom.shopWalletCoinsValue) {
      dom.shopWalletCoinsValue.textContent = formatNumber(save.coins);
    }
  }

  function isModalActive(id) {
    return Boolean(dom.modals[id] && dom.modals[id].classList.contains("active"));
  }

  function updateRuntimeUi() {
    syncGoldenBlock();
    updateWalletUi();
    updateEventButton();
    if (isModalActive("eventModal")) {
      updateWinterEventUi();
    }
    if (isModalActive("winterCalendarModal")) {
      updateWinterCalendarUi();
    }
    if (isModalActive("statsModal")) {
      updateStatsUi();
    }
    if (isModalActive("leaderboardModal")) {
      updateLeaderboardUi();
    }
    if (isModalActive("clickerModal")) {
      updateClickerUi();
    }
    if (isModalActive("customBlockModal")) {
      updateCustomBlockBuilderUi();
    }
    if (isModalActive("gameOverModal")) {
      updateGameOverUi();
    }
  }

  function updateAllStaticUi() {
    applyTranslations();
    syncGoldenBlock();
    dom.difficultyBadge.textContent = t(`difficulty.${state.difficulty}.label`);
    dom.highScoreValue.textContent = formatNumber(save.highScore);
    updateWalletUi();
    dom.menuBestScore.textContent = formatNumber(save.highScore);
    dom.menuDailyStreak.textContent = formatNumber(save.dailyStreak);
    updatePauseButton();
    updateSoundUi();
    updateSettingsUi();
    updateStatsUi();
    updateDailyUi();
    updateShopUi();
    updateLeaderboardAccessUi();
    updateLeaderboardUi();
    updateClickerAccessUi();
    updateClickerUi();
    updateDeveloperUi();
    if (isModalActive("customBlockModal")) {
      renderCustomBlockBuilder();
    }
    updateWinterEventUi();
    if (isModalActive("winterCalendarModal")) {
      updateWinterCalendarUi();
    }
    updateUpdatesUi();
  }

  function updateMenuUi() {
    dom.playButton.textContent = state.running && !state.gameOver && state.paused ? t("top.resume") : t("menu.play");
    dom.menuBestScore.textContent = formatNumber(save.highScore);
    dom.menuDailyStreak.textContent = formatNumber(save.dailyStreak);
    const canClaim = canClaimDaily();
    dom.dailyButton.textContent = canClaim ? t("menu.dailyReady") : t("menu.dailyClaimed");
    updateEventButton();
    updateLeaderboardAccessUi();
    updateClickerAccessUi();
  }

  function updateSettingsUi() {
    const activeDifficulty = save.settings.difficulty in DIFFICULTIES ? save.settings.difficulty : "normal";
    [...dom.difficultyControls.querySelectorAll("button")].forEach((button) => {
      button.classList.toggle("active", button.dataset.difficulty === activeDifficulty);
    });
    dom.difficultyHint.textContent = t(`difficulty.${activeDifficulty}.hint`);
    if (dom.languageSelect) {
      dom.languageSelect.value = currentLanguageCode();
    }
    if (dom.languageHint) {
      dom.languageHint.textContent = t("settings.languageHint");
    }
    if (dom.materialHint) {
      dom.materialHint.textContent = t("settings.materialHint");
    }
    updateSoundUi();
  }

  function updateShopUi() {
    if (dom.shopWalletCoinsValue) {
      dom.shopWalletCoinsValue.textContent = formatNumber(save.coins);
    }
    if (dom.shopMaterialHint) {
      dom.shopMaterialHint.textContent = t("settings.materialHint");
    }
    renderMaterialShop();
  }

  function updateSoundUi() {
    const enabled = Boolean(save.settings.sound);
    dom.muteButton.textContent = enabled ? t("top.soundOn") : t("top.soundOff");
    dom.muteButton.setAttribute("aria-pressed", String(enabled));
    if (dom.settingsSoundButton) {
      dom.settingsSoundButton.setAttribute("aria-pressed", String(enabled));
    }
    if (dom.soundHint) {
      dom.soundHint.textContent = enabled ? t("settings.soundOnHint") : t("settings.soundOffHint");
    }
  }

  function updateStatsUi() {
    dom.statHighScore.textContent = formatNumber(save.highScore);
    dom.statGamesPlayed.textContent = formatNumber(save.gamesPlayed);
    dom.statBlocksPlaced.textContent = formatNumber(save.totalBlocksPlaced);
    dom.statLinesCleared.textContent = formatNumber(save.totalLinesCleared);
  }

  function isTopsReleased(date = new Date()) {
    return Boolean(save.devOverrides && save.devOverrides.leaderboardUnlocked) || date >= TOPS_RELEASE_AT;
  }

  function updateLeaderboardAccessUi() {
    if (!dom.leaderboardButton) {
      return;
    }
    dom.leaderboardButton.classList.remove("hidden");
  }

  function updateClickerAccessUi() {
    if (!dom.clickerButton) {
      return;
    }
    dom.clickerButton.classList.toggle("hidden", !isTopsReleased());
  }

  function updateClickerUi() {
    if (!dom.clickerProgressValue || !dom.clickerGoalValue || !dom.clickerCircle) {
      return;
    }

    const clicks = Math.max(0, Math.min(CLICKER_GOAL, Number(save.clicker.clicks) || 0));
    const progress = Math.min(1, clicks / CLICKER_GOAL);
    dom.clickerProgressValue.textContent = formatNumber(clicks);
    dom.clickerGoalValue.textContent = formatNumber(CLICKER_GOAL);
    dom.clickerCircle.style.setProperty("--clicker-progress", `${progress * 360}deg`);
    dom.clickerCircle.classList.toggle("complete", clicks >= CLICKER_GOAL);
    dom.clickerCircle.disabled = clicks >= CLICKER_GOAL;
    if (dom.clickerProgressFill) {
      dom.clickerProgressFill.style.width = `${progress * 100}%`;
    }
    if (dom.clickerHint) {
      dom.clickerHint.textContent = clicks >= CLICKER_GOAL ? t("clicker.complete") : t("clicker.progress");
    }
  }

  function handleClickerClick() {
    if (!isTopsReleased()) {
      showToast(t("menu.clicker"), t("clicker.locked"));
      playSound("error");
      return;
    }
    if (save.clicker.clicks >= CLICKER_GOAL) {
      showToast(t("menu.clicker"), t("clicker.complete"));
      return;
    }

    const previousClicks = Number(save.clicker.clicks) || 0;
    save.clicker.clicks = Math.min(CLICKER_GOAL, previousClicks + 1);
    state.clickerClicksSinceSave += 1;
    awardClickerMilestoneRewards(previousClicks, save.clicker.clicks);
    if (save.clicker.clicks >= CLICKER_GOAL && !save.clicker.completedAt) {
      save.clicker.completedAt = localDateKey();
      showToast(t("menu.clicker"), t("clicker.complete"));
      playSound("reward");
    } else if (save.clicker.clicks % 500 === 0) {
      playSound("tap");
    }

    updateClickerUi();
    if (state.clickerClicksSinceSave >= CLICKER_SAVE_STEP || save.clicker.clicks >= CLICKER_GOAL) {
      flushClickerSave();
    } else {
      scheduleClickerSave();
    }
  }

  function awardClickerMilestoneRewards(previousClicks, currentClicks) {
    if (currentClicks < CLICKER_REWARD_STEP) {
      return;
    }

    const claimed = new Set(Array.isArray(save.clicker.claimedRewards) ? save.clicker.claimedRewards : []);
    let totalReward = 0;
    let lastMilestone = 0;

    for (let milestone = CLICKER_REWARD_STEP; milestone <= currentClicks && milestone <= CLICKER_GOAL; milestone += CLICKER_REWARD_STEP) {
      if (previousClicks < milestone && !claimed.has(milestone)) {
        const reward = randomInt(CLICKER_REWARD_MIN, CLICKER_REWARD_MAX);
        totalReward += reward;
        lastMilestone = milestone;
        claimed.add(milestone);
      }
    }

    if (totalReward <= 0) {
      save.clicker.claimedRewards = [...claimed].sort((a, b) => a - b);
      return;
    }

    save.clicker.claimedRewards = [...claimed].sort((a, b) => a - b);
    save.coins += totalReward;
    updateWalletUi();
    showToast(t("toast.coins"), t("clicker.rewardToast", {
      amount: formatNumber(totalReward),
      clicks: formatNumber(lastMilestone)
    }));
    playSound("reward");
  }

  function randomInt(min, max) {
    return Math.floor(min + Math.random() * (max - min + 1));
  }

  function scheduleClickerSave() {
    if (clickerSaveTimer) {
      return;
    }

    clickerSaveTimer = window.setTimeout(flushClickerSave, 650);
  }

  function flushClickerSave() {
    if (clickerSaveTimer) {
      clearTimeout(clickerSaveTimer);
      clickerSaveTimer = 0;
    }
    if (state.clickerClicksSinceSave > 0) {
      state.clickerClicksSinceSave = 0;
      saveGame();
    }
  }

  function onlineLeaderboardStatusText() {
    if (!isOnlineLeaderboardEnabled()) {
      return t("leaderboard.onlineDisabled");
    }
    if (state.onlineLeaderboardStatus === "loading") {
      return t("leaderboard.onlineLoading");
    }
    if (state.onlineLeaderboardStatus === "error") {
      return t("leaderboard.onlineError");
    }
    if (state.onlineLeaderboardStatus === "write-error") {
      return t("leaderboard.onlineWriteError");
    }
    return t("leaderboard.onlineReady");
  }

  function updateOnlineLeaderboardStatusUi() {
    if (!dom.onlineLeaderboardStatus) {
      return;
    }
    dom.onlineLeaderboardStatus.textContent = onlineLeaderboardStatusText();
    dom.onlineLeaderboardStatus.dataset.status = state.onlineLeaderboardStatus;
  }

  function sanitizeOnlineLeaderboardEntry(entry, fallbackId = "") {
    if (!entry || typeof entry !== "object") {
      return null;
    }

    if (entry.type === "bot") {
      return null;
    }

    const rawScore = Number(entry.score);
    if (!Number.isFinite(rawScore) || rawScore < 0) {
      return null;
    }
    const score = Math.floor(rawScore);

    const type = entry.type === "developer" ? "developer" : "player";
    const adminLevel = normalizeAdminLevel(entry.adminLevel === undefined ? (entry.admin ? 1 : 0) : entry.adminLevel);
    return {
      id: typeof entry.id === "string" && entry.id ? entry.id.slice(0, 80) : createLeaderboardId(fallbackId),
      type,
      playerId: typeof entry.playerId === "string" && entry.playerId
        ? entry.playerId.slice(0, 80)
        : (typeof entry.id === "string" && entry.id ? entry.id.slice(0, 80) : createLeaderboardId(fallbackId)),
      name: sanitizePlayerName(entry.name),
      adminLevel,
      score,
      date: typeof entry.date === "string" ? entry.date.slice(0, 20) : "",
      lines: Number.isFinite(Number(entry.lines)) ? Math.max(0, Math.floor(Number(entry.lines))) : 0,
      blocks: Number.isFinite(Number(entry.blocks)) ? Math.max(0, Math.floor(Number(entry.blocks))) : 0,
      coins: Number.isFinite(Number(entry.coins)) ? Math.max(0, Math.floor(Number(entry.coins))) : 0,
      difficulty: typeof entry.difficulty === "string" && entry.difficulty in DIFFICULTIES ? entry.difficulty : "normal",
      banned: isActiveBan(entry),
      banExpiresAt: typeof entry.banExpiresAt === "string" ? entry.banExpiresAt.slice(0, 40) : "",
      banReason: sanitizeAdminReason(entry.banReason),
      admin: adminLevel > 0,
      reported: Boolean(entry.reported),
      online: Boolean(entry.online)
    };
  }

  function sanitizeOnlineLeaderboardData(data) {
    const rawEntries = Array.isArray(data)
      ? data
      : Object.entries(data || {}).map(([key, value]) => ({
        ...(value && typeof value === "object" ? value : {}),
        id: value && typeof value.id === "string" && value.id ? value.id : `online-${key}`
      }));

    const entries = rawEntries
      .map((entry, index) => sanitizeOnlineLeaderboardEntry({ ...entry, online: true }, index))
      .filter(Boolean)
      .sort((a, b) => b.score - a.score);

    refreshLeaderboardReports(entries);
    return entries;
  }

  function mergeLeaderboardEntries(entries) {
    const map = new Map();
    entries.forEach((entry) => {
      const normalized = sanitizeOnlineLeaderboardEntry(entry, map.size);
      if (!normalized) {
        return;
      }
      const profile = save.playerAdminData && save.playerAdminData[normalized.playerId];
      if (profile) {
        normalized.adminLevel = normalizeAdminLevel(profile.adminLevel);
        normalized.admin = normalized.adminLevel > 0;
        normalized.banned = isActiveBan(profile);
        normalized.banExpiresAt = profile.banExpiresAt || "";
        normalized.banReason = profile.banReason || "";
      }
      const existing = map.get(normalized.id);
      if (!existing || normalized.online || normalized.score > existing.score) {
        map.set(normalized.id, normalized);
      }
    });

    return [...map.values()]
      .sort((a, b) => b.score - a.score);
  }

  async function refreshOnlineLeaderboard(force = false) {
    if (!isOnlineLeaderboardEnabled()) {
      state.onlineLeaderboardEntries = [];
      state.onlineLeaderboardStatus = "disabled";
      state.onlineLeaderboardError = "";
      updateOnlineLeaderboardStatusUi();
      return;
    }

    const now = Date.now();
    if (state.onlineLeaderboardSyncing) {
      return;
    }
    if (!force && now - state.onlineLeaderboardLastSync < ONLINE_LEADERBOARD_REFRESH_MS) {
      return;
    }

    state.onlineLeaderboardSyncing = true;
    state.onlineLeaderboardStatus = "loading";
    state.onlineLeaderboardError = "";
    updateOnlineLeaderboardStatusUi();

    try {
      const response = await fetchWithTimeout(onlineLeaderboardEndpoint());
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      state.onlineLeaderboardEntries = sanitizeOnlineLeaderboardData(data);
      try {
        await syncLocalLeaderboardEntry();
        state.onlineLeaderboardStatus = "ready";
      } catch (uploadError) {
        state.onlineLeaderboardStatus = "write-error";
        state.onlineLeaderboardError = String(uploadError && uploadError.message ? uploadError.message : uploadError);
      }
      state.onlineLeaderboardLastSync = Date.now();
    } catch (error) {
      state.onlineLeaderboardStatus = "error";
      state.onlineLeaderboardError = String(error && error.message ? error.message : error);
    } finally {
      state.onlineLeaderboardSyncing = false;
      if (isModalActive("leaderboardModal")) {
        updateLeaderboardUi();
      } else {
        updateOnlineLeaderboardStatusUi();
      }
    }
  }

  async function syncLocalLeaderboardEntry() {
    const localBest = collapseLeaderboardPlayers(mergeLeaderboardEntries(save.leaderboard))
      .find((entry) => entry.playerId === save.playerId);
    if (!localBest) {
      return;
    }

    const remoteBest = collapseLeaderboardPlayers(state.onlineLeaderboardEntries)
      .find((entry) => entry.playerId === save.playerId);
    if (remoteBest && remoteBest.score >= localBest.score) {
      return;
    }

    const payload = leaderboardUploadPayload(localBest);
    if (!payload) {
      return;
    }

    const response = await fetchWithTimeout(onlineLeaderboardEndpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    state.onlineLeaderboardEntries = mergeLeaderboardEntries([
      ...state.onlineLeaderboardEntries,
      { ...payload, online: true }
    ]);
  }

  function leaderboardUploadPayload(entry) {
    const normalized = sanitizeOnlineLeaderboardEntry(entry);
    if (!normalized || normalized.type === "bot") {
      return null;
    }

    return {
      id: normalized.id,
      playerId: normalized.playerId,
      name: normalized.name,
      adminLevel: normalized.adminLevel,
      type: normalized.type,
      score: normalized.score,
      date: normalized.date || localDateKey(),
      lines: normalized.lines,
      blocks: normalized.blocks,
      coins: normalized.coins,
      difficulty: normalized.difficulty,
      banned: false,
      banExpiresAt: "",
      banReason: "",
      admin: normalizeAdminLevel(save.adminLevel) > 0,
      reported: normalized.coins > COIN_REPORT_LIMIT,
      createdAt: new Date().toISOString()
    };
  }

  async function pushOnlineLeaderboardEntry(entry) {
    if (!isOnlineLeaderboardEnabled()) {
      return;
    }

    const payload = leaderboardUploadPayload(entry);
    if (!payload) {
      return;
    }

    state.onlineLeaderboardEntries = mergeLeaderboardEntries([payload, ...state.onlineLeaderboardEntries]);
    state.onlineLeaderboardStatus = "loading";
    updateOnlineLeaderboardStatusUi();

    let writeCompleted = false;
    try {
      const response = await fetchWithTimeout(onlineLeaderboardEndpoint(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      writeCompleted = true;
      state.onlineLeaderboardLastSync = 0;
      await refreshOnlineLeaderboard(true);
    } catch (error) {
      state.onlineLeaderboardStatus = writeCompleted ? "error" : "write-error";
      state.onlineLeaderboardError = String(error && error.message ? error.message : error);
      updateOnlineLeaderboardStatusUi();
    }
  }

  function updateLeaderboardUi() {
    if (!dom.leaderboardList) {
      return;
    }

    updateOnlineLeaderboardStatusUi();

    if (refreshLeaderboardReports()) {
      saveGame();
    }

    updateLeaderboardTabs();
    const isSearchTab = state.leaderboardTab === "search";
    if (dom.leaderboardSearchPanel) {
      dom.leaderboardSearchPanel.classList.toggle("hidden", !isSearchTab);
    }
    if (dom.leaderboardSearchInput) {
      dom.leaderboardSearchInput.placeholder = t("leaderboard.searchPlaceholder");
      dom.leaderboardSearchInput.setAttribute("aria-label", t("leaderboard.searchLabel"));
    }
    dom.leaderboardList.innerHTML = "";

    const allEntries = leaderboardEntriesForCurrentTab();
    const query = normalizeLeaderboardSearch(state.leaderboardSearchQuery);
    const entries = isSearchTab
      ? (query
        ? allEntries.filter((entry) => normalizeLeaderboardSearch(leaderboardPlayerName(entry)).includes(query))
        : [])
      : allEntries.filter((entry) => entry.score > 0).slice(0, 10);

    if (!entries.length) {
      const item = document.createElement("div");
      item.className = "leaderboard-empty";
      item.textContent = isSearchTab
        ? (query ? t("leaderboard.noMatches") : t("leaderboard.searchStart"))
        : t("leaderboard.empty");
      dom.leaderboardList.appendChild(item);
      renderLeaderboardDetail(null);
      return;
    }

    if (!entries.some((entry) => entry.id === state.selectedLeaderboardId)) {
      state.selectedLeaderboardId = "";
    }

    const highlightedEntryId = highlightedLeaderboardEntryId(entries);
    const rows = document.createDocumentFragment();
    entries.forEach((entry, index) => {
      const row = document.createElement("button");
      const classes = ["leaderboard-row"];
      const meta = [formatLeaderboardMeta(entry), ...leaderboardEntryBadges(entry)].filter(Boolean).join(" / ");
      if (entry.id === highlightedEntryId) {
        classes.push("you");
      }
      if (entry.banned) {
        classes.push("banned");
      }
      if (entry.admin && entry.type !== "developer") {
        classes.push("admin");
      }
      if (entry.reported) {
        classes.push("reported");
      }
      if (entry.id === state.selectedLeaderboardId) {
        classes.push("selected");
      }
      row.type = "button";
      row.className = classes.join(" ");
      row.dataset.leaderboardId = entry.id;
      row.innerHTML = `
        <span class="leaderboard-rank">${index + 1}</span>
        <span class="leaderboard-name">${escapeHtml(leaderboardPlayerName(entry))}</span>
        <strong>${formatNumber(entry.score)}</strong>
        <small>${escapeHtml(meta)}</small>
      `;
      rows.appendChild(row);
    });
    dom.leaderboardList.appendChild(rows);

    renderLeaderboardDetail(leaderboardEntryById(state.selectedLeaderboardId));
  }

  function formatLeaderboardMeta(entry) {
    return entry.date || "";
  }

  function leaderboardEntriesForCurrentTab() {
    const localEntries = Array.isArray(save.leaderboard) ? save.leaderboard : [];
    const onlineEntries = isOnlineLeaderboardEnabled() ? state.onlineLeaderboardEntries : [];
    return collapseLeaderboardPlayers(mergeLeaderboardEntries([...onlineEntries, ...localEntries]));
  }

  function collapseLeaderboardPlayers(entries) {
    const bestByPlayer = new Map();
    entries
      .filter((entry) => (entry.type === "player" || entry.type === "developer") && !entry.banned)
      .forEach((entry) => {
        const playerKey = entry.playerId || entry.id;
        const existing = bestByPlayer.get(playerKey);
        if (!existing || entry.score > existing.score) {
          bestByPlayer.set(playerKey, entry);
        } else if (entry.score === existing.score) {
          existing.admin = existing.admin || entry.admin;
          existing.reported = existing.reported || entry.reported;
          existing.name = existing.name || entry.name;
        }
      });

    return [...bestByPlayer.values()].sort((a, b) =>
      b.score - a.score || leaderboardPlayerName(a).localeCompare(leaderboardPlayerName(b), languageMeta().locale)
    );
  }

  function highlightedLeaderboardEntryId(entries) {
    const ownEntry = entries.find((entry) => entry.playerId === save.playerId);
    return ownEntry ? ownEntry.id : "";
  }

  function updateLeaderboardTabs() {
    if (!dom.leaderboardTabs) {
      return;
    }

    dom.leaderboardTabs.querySelectorAll("[data-leaderboard-tab]").forEach((button) => {
      const active = button.dataset.leaderboardTab === state.leaderboardTab;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function leaderboardEntryLabel(entry) {
    if (entry.type === "developer") {
      return t("leaderboard.developer");
    }
    if (entry.type === "bot") {
      return t("leaderboard.bot");
    }
    return entry.adminLevel > 0
      ? t("leaderboard.adminLevel", { level: entry.adminLevel })
      : t("leaderboard.player");
  }

  function leaderboardPlayerName(entry) {
    return sanitizePlayerName(entry.name) || t("leaderboard.player");
  }

  function normalizeLeaderboardSearch(value) {
    return sanitizePlayerName(value)
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase(languageMeta().locale);
  }

  function leaderboardEntryBadges(entry) {
    return [
      entry.playerId === save.playerId ? t("leaderboard.you") : "",
      entry.adminLevel > 0 && entry.type !== "developer"
        ? t("leaderboard.adminLevel", { level: entry.adminLevel })
        : "",
      entry.banned ? t("leaderboard.banned") : "",
      entry.reported ? t("leaderboard.reported") : ""
    ].filter(Boolean);
  }

  function leaderboardStatusText(entry) {
    const status = [entry.banned ? t("leaderboard.banned") : t("leaderboard.active")];
    if (entry.playerId === save.playerId) {
      status.push(t("leaderboard.you"));
    }
    if (entry.adminLevel > 0 && entry.type !== "developer") {
      status.push(t("leaderboard.adminLevel", { level: entry.adminLevel }));
    }
    if (entry.reported) {
      status.push(t("leaderboard.reported"));
    }
    return status.join(" / ");
  }

  function refreshLeaderboardReports(entries = save.leaderboard) {
    if (!Array.isArray(entries)) {
      return false;
    }

    let changed = false;
    entries.forEach((entry) => {
      const coins = Number.isFinite(Number(entry.coins)) ? Math.max(0, Math.floor(Number(entry.coins))) : 0;
      const shouldReport = entry.type === "player" && coins > COIN_REPORT_LIMIT;
      if (entry.coins !== coins) {
        entry.coins = coins;
        changed = true;
      }
      if (entry.type === "developer" && entry.admin) {
        entry.admin = false;
        changed = true;
      }
      if (entry.reported !== shouldReport) {
        entry.reported = shouldReport;
        changed = true;
      }
    });

    return changed;
  }

  function leaderboardEntryById(id) {
    return leaderboardEntriesForCurrentTab().find((entry) => entry.id === id) || null;
  }

  function editableLeaderboardEntryById(id) {
    return save.leaderboard.find((entry) => entry.id === id) || null;
  }

  function handleLeaderboardTabClick(event) {
    const button = event.target.closest("[data-leaderboard-tab]");
    if (!button) {
      return;
    }

    const tab = button.dataset.leaderboardTab === "search" ? "search" : "top";
    if (state.leaderboardTab === tab) {
      return;
    }

    state.leaderboardTab = tab;
    state.selectedLeaderboardId = "";
    updateLeaderboardUi();
    playSound("tap");
  }

  function handleLeaderboardClick(event) {
    const row = event.target.closest("[data-leaderboard-id]");
    if (!row) {
      return;
    }
    state.selectedLeaderboardId = row.dataset.leaderboardId;
    updateLeaderboardUi();
  }

  function renderLeaderboardDetail(entry) {
    if (!dom.leaderboardDetail) {
      return;
    }

    if (!entry) {
      dom.leaderboardDetail.classList.add("hidden");
      dom.leaderboardDetail.innerHTML = "";
      return;
    }

    const reportMarkup = entry.reported
      ? `<div class="leaderboard-report"><strong>${t("leaderboard.reported")}</strong><span>${t("leaderboard.reportedHint")}</span></div>`
      : "";
    dom.leaderboardDetail.classList.remove("hidden");
    dom.leaderboardDetail.innerHTML = `
      <div class="leaderboard-detail-head">
        <strong>${t("leaderboard.details")}</strong>
        <span>${escapeHtml(leaderboardPlayerName(entry))}</span>
      </div>
      <div class="leaderboard-stats">
        ${leaderboardStat(t("score.current"), formatNumber(entry.score))}
        ${leaderboardStat(t("leaderboard.date"), entry.date || "-")}
        ${leaderboardStat(t("leaderboard.type"), leaderboardEntryLabel(entry))}
        ${leaderboardStat(t("leaderboard.coins"), formatNumber(entry.coins || 0))}
        ${leaderboardStat(t("leaderboard.lines"), formatNumber(entry.lines || 0))}
        ${leaderboardStat(t("leaderboard.blocks"), formatNumber(entry.blocks || 0))}
        ${leaderboardStat(t("leaderboard.difficulty"), t(`difficulty.${entry.difficulty || "normal"}.label`))}
        ${leaderboardStat(t("leaderboard.status"), leaderboardStatusText(entry))}
      </div>
      ${reportMarkup}
      <div class="leaderboard-detail-actions">
        ${entry.admin && entry.type === "player" && !entry.banned ? `<button class="menu-button" type="button" data-admin-coins="${entry.id}">${t("leaderboard.giveAdminCoins")}</button>` : ""}
      </div>
    `;
    if (!save.developerUnlocked) {
      const developerCoinButton = dom.leaderboardDetail.querySelector("[data-admin-coins]");
      if (developerCoinButton) {
        developerCoinButton.remove();
      }
    }
    appendAdminRoleControls(entry);
  }

  function appendAdminRoleControls(entry) {
    if (!save.developerUnlocked || !entry || entry.type !== "player") {
      return;
    }

    const panel = document.createElement("div");
    panel.className = "leaderboard-admin-role";
    const label = document.createElement("label");
    const labelText = document.createElement("span");
    labelText.textContent = t("developer.adminLevel");
    const select = document.createElement("select");
    select.className = "select-control";
    select.dataset.adminLevelSelect = entry.id;
    [
      [0, t("admin.levelNone")],
      [1, t("admin.levelLabel", { level: 1 })],
      [2, t("admin.levelLabel", { level: 2 })],
      [3, t("admin.levelLabel", { level: 3 })]
    ].forEach(([value, title]) => {
      const option = document.createElement("option");
      option.value = String(value);
      option.textContent = title;
      select.appendChild(option);
    });
    select.value = String(normalizeAdminLevel(entry.adminLevel));
    label.append(labelText, select);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "menu-button";
    button.dataset.assignAdminLevel = entry.id;
    button.textContent = t("developer.setAdminLevel");
    panel.append(label, button);

    const actions = dom.leaderboardDetail.querySelector(".leaderboard-detail-actions");
    if (actions) {
      dom.leaderboardDetail.insertBefore(panel, actions);
    } else {
      dom.leaderboardDetail.appendChild(panel);
    }
  }

  function leaderboardStat(label, value) {
    return `<div><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`;
  }

  function handleLeaderboardDetailClick(event) {
    const assignLevelButton = event.target.closest("[data-assign-admin-level]");
    if (assignLevelButton) {
      if (!save.developerUnlocked) {
        return;
      }
      const entry = leaderboardEntryById(assignLevelButton.dataset.assignAdminLevel);
      const levelSelect = dom.leaderboardDetail.querySelector("[data-admin-level-select]");
      if (!entry || !levelSelect || levelSelect.dataset.adminLevelSelect !== entry.id) {
        return;
      }
      if (applyPlayerAdminLevel(entry.playerId, levelSelect.value)) {
        showToast(t("developer.adminLevelSaved"), leaderboardPlayerName(entry));
        playSound("reward");
      }
      return;
    }

    const adminCoinButton = event.target.closest("[data-admin-coins]");
    if (adminCoinButton) {
      if (!save.developerUnlocked) {
        return;
      }
      const entry = editableLeaderboardEntryById(adminCoinButton.dataset.adminCoins);
      if (!entry || !entry.admin || entry.type !== "player" || entry.banned) {
        return;
      }

      const wasReported = entry.reported;
      entry.coins = Math.min(Number.MAX_SAFE_INTEGER, (Number(entry.coins) || 0) + ADMIN_COIN_GRANT);
      refreshLeaderboardReports();
      saveGame();
      updateLeaderboardUi();
      const message = entry.reported && !wasReported ? t("toast.leaderboardReport") : t("leaderboard.coins");
      showToast(t("toast.adminCoinsAdded", { amount: formatNumber(ADMIN_COIN_GRANT) }), message);
      playSound("reward");
      return;
    }

  }

  function addLeaderboardEntry(score, type = "player", stats = {}) {
    const safeScore = Number.isFinite(Number(score)) ? Math.max(0, Math.floor(Number(score))) : 0;
    if (safeScore <= 0) {
      return;
    }

    const safeType = type === "developer" ? "developer" : "player";
    if (safeType === "developer") {
      save.leaderboard = save.leaderboard.filter((entry) => entry.type !== "developer");
    }

    const entry = {
      id: createLeaderboardId(),
      playerId: save.playerId,
      name: save.playerName,
      adminLevel: normalizeAdminLevel(save.adminLevel),
      type: safeType,
      score: safeScore,
      date: localDateKey(),
      lines: Number.isFinite(Number(stats.lines)) ? Math.max(0, Math.floor(Number(stats.lines))) : 0,
      blocks: Number.isFinite(Number(stats.blocks)) ? Math.max(0, Math.floor(Number(stats.blocks))) : 0,
      coins: Number.isFinite(Number(stats.coins)) ? Math.max(0, Math.floor(Number(stats.coins))) : save.coins,
      difficulty: typeof stats.difficulty === "string" && stats.difficulty in DIFFICULTIES ? stats.difficulty : state.difficulty,
      banned: false,
      banExpiresAt: "",
      banReason: "",
      admin: normalizeAdminLevel(save.adminLevel) > 0,
      reported: false
    };

    save.leaderboard.push(entry);
    refreshLeaderboardReports();
    save.leaderboard = save.leaderboard
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);
    saveGame();
    updateLeaderboardUi();
    pushOnlineLeaderboardEntry(entry);
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function normalizedDeveloperCode(value) {
    return String(value || "").trim().toUpperCase();
  }

  function unlockDeveloperMode() {
    const value = dom.developerCodeInput ? dom.developerCodeInput.value : "";
    if (normalizedDeveloperCode(value) !== DEVELOPER_CODE) {
      showToast(t("toast.developerWrongCode"), t("developer.codeLabel"));
      playSound("error");
      return;
    }

    save.developerUnlocked = true;
    saveGame();
    showToast(t("toast.developerUnlocked"), t("developer.title"));
    playSound("reward");
    openDeveloperPanel("mainMenu");
  }

  function ensureDeveloperUnlocked() {
    if (save.developerUnlocked) {
      return true;
    }
    showToast(t("toast.developerWrongCode"), t("developer.codeLabel"));
    playSound("error");
    return false;
  }

  function updateDeveloperUi() {
    if (!save.developerUnlocked || !dom.devScoreInput) {
      return;
    }

    dom.devScoreInput.value = String(state.score);
    dom.devHighScoreInput.value = String(save.highScore);
    dom.devCoinsInput.value = String(save.coins);
    if (dom.devOnlineUrlInput) {
      dom.devOnlineUrlInput.value = onlineLeaderboardBaseUrl();
    }
    renderDeveloperMaterialOptions();
    setDeveloperToggle(dom.devLeaderboardToggle, Boolean(save.devOverrides && save.devOverrides.leaderboardUnlocked));
    setDeveloperToggle(dom.devFreeShopToggle, Boolean(save.devOverrides && save.devOverrides.freeShop));
  }

  function renderDeveloperMaterialOptions() {
    if (!dom.devMaterialSelect) {
      return;
    }

    const current = selectedMaterialId();
    dom.devMaterialSelect.innerHTML = "";
    BLOCK_MATERIALS.forEach((material) => {
      if (material.id === "custom" && !hasCustomSkin()) {
        return;
      }
      const option = document.createElement("option");
      option.value = material.id;
      option.textContent = t(`material.${material.id}.name`);
      dom.devMaterialSelect.appendChild(option);
    });
    dom.devMaterialSelect.value = current === "custom" && !hasCustomSkin() ? "neon" : current;
  }

  function setDeveloperToggle(button, enabled) {
    if (!button) {
      return;
    }
    button.classList.toggle("active", enabled);
    button.setAttribute("aria-pressed", String(enabled));
  }

  function developerNumber(input, fallback = 0) {
    const value = Number(input && input.value);
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : fallback;
  }

  function applyDeveloperScore() {
    if (!ensureDeveloperUnlocked()) {
      return;
    }
    state.score = developerNumber(dom.devScoreInput, state.score);
    save.highScore = Math.max(save.highScore, state.score);
    saveGame();
    updateScoreDisplays(false);
    addLeaderboardEntry(state.score, "developer", {
      lines: state.linesThisGame,
      blocks: state.blocksThisGame,
      difficulty: state.difficulty,
      coins: save.coins
    });
    updateAllStaticUi();
    showToast(t("toast.developerApplied"), t("developer.score"));
    checkAchievements();
  }

  function applyDeveloperHighScore() {
    if (!ensureDeveloperUnlocked()) {
      return;
    }
    save.highScore = developerNumber(dom.devHighScoreInput, save.highScore);
    saveGame();
    updateScoreDisplays(false);
    updateAllStaticUi();
    showToast(t("toast.developerApplied"), t("developer.highScore"));
    checkAchievements();
  }

  function applyDeveloperCoins() {
    if (!ensureDeveloperUnlocked()) {
      return;
    }
    save.coins = developerNumber(dom.devCoinsInput, save.coins);
    saveGame();
    updateAllStaticUi();
    showToast(t("toast.developerApplied"), t("developer.coins"));
  }

  function applyDeveloperOnlineLeaderboardUrl() {
    if (!ensureDeveloperUnlocked() || !dom.devOnlineUrlInput) {
      return;
    }

    const rawValue = dom.devOnlineUrlInput.value.trim();
    const url = sanitizeOnlineLeaderboardUrl(rawValue);
    if (rawValue && !url) {
      showToast(t("developer.onlineTopInvalid"), t("developer.onlineTop"));
      playSound("error");
      return;
    }

    save.onlineLeaderboardUrl = url;
    state.onlineLeaderboardEntries = [];
    state.onlineLeaderboardLastSync = 0;
    state.onlineLeaderboardStatus = url ? "loading" : "disabled";
    saveGame();
    updateAllStaticUi();
    showToast(url ? t("developer.onlineTopSaved") : t("developer.onlineTopCleared"), t("developer.onlineTop"));
    playSound(url ? "reward" : "tap");
    if (url) {
      refreshOnlineLeaderboard(true);
    }
  }

  function allLeaderboardPlayers() {
    const playersById = new Map();
    const localEntries = Array.isArray(save.leaderboard) ? save.leaderboard : [];
    const onlineEntries = Array.isArray(state.onlineLeaderboardEntries) ? state.onlineLeaderboardEntries : [];
    mergeLeaderboardEntries([...onlineEntries, ...localEntries])
      .filter((entry) => entry.type === "player")
      .forEach((entry) => {
        const key = entry.playerId || entry.id;
        const current = playersById.get(key);
        if (!current || entry.score > current.score) {
          playersById.set(key, entry);
        }
      });
    return [...playersById.values()].sort((a, b) => b.score - a.score);
  }

  function effectivePlayerAdminProfile(playerId) {
    const savedProfile = save.playerAdminData && save.playerAdminData[playerId];
    if (savedProfile) {
      return savedProfile;
    }
    const entry = allLeaderboardPlayers().find((player) => player.playerId === playerId);
    if (playerId === save.playerId) {
      return {
        adminLevel: normalizeAdminLevel(save.adminLevel),
        banned: Boolean(entry && entry.banned),
        banExpiresAt: entry ? entry.banExpiresAt : "",
        banReason: entry ? entry.banReason : ""
      };
    }
    return entry || { adminLevel: 0, banned: false, banExpiresAt: "", banReason: "" };
  }

  function setPlayerAdminProfile(playerId, updates) {
    if (!playerId) {
      return null;
    }
    if (!save.playerAdminData || typeof save.playerAdminData !== "object") {
      save.playerAdminData = {};
    }

    const previous = effectivePlayerAdminProfile(playerId);
    const profile = {
      adminLevel: updates.adminLevel === undefined ? normalizeAdminLevel(previous.adminLevel) : normalizeAdminLevel(updates.adminLevel),
      banned: updates.banned === undefined ? isActiveBan(previous) : Boolean(updates.banned),
      banExpiresAt: updates.banExpiresAt === undefined ? (previous.banExpiresAt || "") : String(updates.banExpiresAt || ""),
      banReason: updates.banReason === undefined ? sanitizeAdminReason(previous.banReason) : sanitizeAdminReason(updates.banReason)
    };
    save.playerAdminData[playerId] = profile;

    if (playerId === save.playerId) {
      save.adminLevel = profile.adminLevel;
    }

    [...save.leaderboard, ...state.onlineLeaderboardEntries].forEach((entry) => {
      if (entry.playerId !== playerId) {
        return;
      }
      entry.adminLevel = profile.adminLevel;
      entry.admin = profile.adminLevel > 0;
      entry.banned = isActiveBan(profile);
      entry.banExpiresAt = profile.banExpiresAt;
      entry.banReason = profile.banReason;
    });

    saveGame();
    updateAllStaticUi();
    return profile;
  }

  function applyPlayerAdminLevel(playerId, level) {
    if (!save.developerUnlocked || !playerId) {
      return false;
    }
    const normalizedLevel = normalizeAdminLevel(level);
    setPlayerAdminProfile(playerId, {
      adminLevel: normalizedLevel,
      banned: undefined,
      banExpiresAt: undefined,
      banReason: undefined
    });
    return true;
  }

  function applyDeveloperMaterial() {
    if (!ensureDeveloperUnlocked() || !dom.devMaterialSelect) {
      return;
    }

    const material = dom.devMaterialSelect.value;
    if (material === "custom" && !hasCustomSkin()) {
      showToast(t("toast.skinUploadFailed"), t("skin.photoOnly"));
      playSound("error");
      return;
    }

    if (!save.ownedMaterials.includes(material)) {
      save.ownedMaterials.push(material);
    }
    save.selectedMaterial = material;
    applySelectedMaterialToGame();
    saveGame();
    updateAllStaticUi();
    renderPieces();
    syncBoard();
    showToast(t("toast.developerApplied"), t(`material.${material}.name`));
    playSound("tap");
  }

  function unlockDeveloperMaterials() {
    if (!ensureDeveloperUnlocked()) {
      return;
    }
    const materialIds = BLOCK_MATERIALS
      .filter((material) => material.id !== "custom")
      .map((material) => material.id);
    save.ownedMaterials = [...new Set([...save.ownedMaterials, ...materialIds])];
    saveGame();
    updateAllStaticUi();
    showToast(t("toast.developerApplied"), t("developer.unlockMaterials"));
    playSound("reward");
  }

  function clearDeveloperBoard() {
    if (!ensureDeveloperUnlocked()) {
      return;
    }
    state.board = createEmptyBoard();
    state.busy = false;
    state.gameOver = false;
    syncBoard();
    updateAllStaticUi();
    showToast(t("toast.developerApplied"), t("developer.clearBoard"));
  }

  function generateDeveloperPieces() {
    if (!ensureDeveloperUnlocked()) {
      return;
    }
    state.busy = false;
    if (!state.running) {
      state.running = true;
      state.paused = false;
      state.gameOver = false;
    }
    generatePieces();
    updateAllStaticUi();
    showToast(t("toast.developerApplied"), t("developer.newPieces"));
  }

  function spawnDeveloperGoldBlock() {
    if (!ensureDeveloperUnlocked()) {
      return;
    }
    spawnGoldenBlock(true);
    showToast(t("toast.developerApplied"), t("developer.goldBlock"));
    playSound("reward");
  }

  function openCustomBlockBuilder(backTarget) {
    if (!ensureDeveloperUnlocked()) {
      return;
    }

    state.customBlockDraft = new Set();
    if (dom.customBlockChanceInput) {
      dom.customBlockChanceInput.value = customBlockChanceInputValue(CUSTOM_BLOCK_CHANCE_DEFAULT);
    }
    renderCustomBlockBuilder();
    openModal("customBlockModal", backTarget);
  }

  function renderCustomBlockBuilder() {
    if (!dom.customBlockGrid) {
      return;
    }

    dom.customBlockGrid.innerHTML = "";
    for (let row = 0; row < CUSTOM_BLOCK_GRID_SIZE; row += 1) {
      for (let col = 0; col < CUSTOM_BLOCK_GRID_SIZE; col += 1) {
        const key = `${row}:${col}`;
        const cell = document.createElement("button");
        cell.type = "button";
        cell.className = `custom-block-cell${state.customBlockDraft.has(key) ? " active" : ""}`;
        cell.dataset.customBlockCell = key;
        cell.setAttribute("role", "gridcell");
        cell.setAttribute("aria-pressed", String(state.customBlockDraft.has(key)));
        dom.customBlockGrid.appendChild(cell);
      }
    }

    updateCustomBlockBuilderUi();
  }

  function updateCustomBlockBuilderUi() {
    const count = state.customBlockDraft.size;
    if (dom.customBlockStatus) {
      dom.customBlockStatus.textContent = t("developer.customBlockStatus", {
        count: formatNumber(count),
        max: formatNumber(CUSTOM_BLOCK_MAX_CELLS)
      });
    }
    if (dom.customBlockPublishButton) {
      dom.customBlockPublishButton.disabled = count === 0;
    }
  }

  function handleCustomBlockGridClick(event) {
    if (!save.developerUnlocked) {
      return;
    }

    const cell = event.target.closest("[data-custom-block-cell]");
    if (!cell) {
      return;
    }

    const key = cell.dataset.customBlockCell;
    if (state.customBlockDraft.has(key)) {
      state.customBlockDraft.delete(key);
    } else {
      if (state.customBlockDraft.size >= CUSTOM_BLOCK_MAX_CELLS) {
        showToast(t("developer.customBlockTitle"), t("developer.customBlockMax", { max: formatNumber(CUSTOM_BLOCK_MAX_CELLS) }));
        playSound("error");
        return;
      }
      state.customBlockDraft.add(key);
    }

    renderCustomBlockBuilder();
    playSound("tap");
  }

  function clearCustomBlockDraft() {
    if (!ensureDeveloperUnlocked()) {
      return;
    }

    state.customBlockDraft = new Set();
    renderCustomBlockBuilder();
    playSound("tap");
  }

  function normalizeCustomBlockChanceField() {
    if (!dom.customBlockChanceInput) {
      return;
    }

    const chance = readCustomBlockChanceInput();
    if (chance !== null) {
      dom.customBlockChanceInput.value = customBlockChanceInputValue(chance);
    }
  }

  function customBlockDraftCells() {
    return [...state.customBlockDraft].map((key) => {
      const [row, col] = key.split(":").map(Number);
      return [col, row];
    });
  }

  function publishCustomBlock() {
    if (!ensureDeveloperUnlocked()) {
      return;
    }

    const cells = normalizeCustomBlockCells(customBlockDraftCells());
    if (!cells.length) {
      showToast(t("developer.customBlockTitle"), t("developer.customBlockEmpty"));
      playSound("error");
      return;
    }

    const chance = readCustomBlockChanceInput();
    if (chance === null) {
      showToast(t("developer.customBlockTitle"), t("developer.customBlockChanceInvalid", {
        min: formatCustomBlockChance(CUSTOM_BLOCK_CHANCE_MIN),
        max: formatCustomBlockChance(CUSTOM_BLOCK_CHANCE_MAX)
      }));
      playSound("error");
      return;
    }

    const signature = customBlockSignature(cells);
    const duplicate = (save.customBlocks || []).some((block) => customBlockSignature(block.cells) === signature);
    if (duplicate) {
      showToast(t("developer.customBlockTitle"), t("developer.customBlockDuplicate"));
      playSound("error");
      return;
    }

    save.customBlocks = Array.isArray(save.customBlocks) ? save.customBlocks : [];
    save.customBlocks.unshift({
      id: createCustomBlockId(save.customBlocks.length),
      cells,
      chance,
      createdAt: localDateKey()
    });
    save.customBlocks = save.customBlocks.slice(0, CUSTOM_BLOCK_LIMIT);
    state.customBlockDraft = new Set();
    saveGame();
    renderCustomBlockBuilder();
    updateAllStaticUi();
    showToast(t("developer.customBlockAdded"), t("developer.customBlockAddedDetail", {
      count: formatNumber(cells.length),
      chance: formatCustomBlockChance(chance)
    }));
    playSound("reward");
  }

  function toggleDeveloperOverride(key) {
    if (!ensureDeveloperUnlocked()) {
      return;
    }
    save.devOverrides[key] = !save.devOverrides[key];
    saveGame();
    updateAllStaticUi();
    showToast(t("toast.developerApplied"), key === "freeShop" ? t("developer.freeShop") : t("developer.openTops"));
  }

  function updateGameOverUi() {
    dom.gameOverScore.textContent = formatNumber(state.score);
    dom.gameOverBest.textContent = formatNumber(save.highScore);
    dom.gameOverLines.textContent = formatNumber(state.linesThisGame);
  }

  function materialShopTargets() {
    return [dom.materialShop, dom.shopMaterialShop].filter(Boolean);
  }

  function renderMaterialShop() {
    const targets = materialShopTargets();
    if (targets.length === 0) {
      return;
    }

    targets.forEach((target) => {
      target.innerHTML = "";

      BLOCK_MATERIALS.forEach((material) => {
        const isCustom = material.id === "custom";
        const owned = isMaterialOwned(material.id);
        const active = selectedMaterialId() === material.id;
        const canBuy = isDeveloperFreeShop() || save.coins >= material.price;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `material-card${owned ? " owned" : " locked"}${active ? " active" : ""}`;
        card.dataset.material = material.id;
        card.style.setProperty("--preview-color", material.preview);
        if (isCustom && hasCustomSkin()) {
          card.style.setProperty("--skin-image", customSkinCssValue());
        }

        const status = isCustom
          ? customSkinStatus(active, owned, canBuy)
          : active
            ? t("material.status.selected")
            : owned
              ? t("material.status.owned")
              : canBuy
                ? t("material.status.buy", { price: formatNumber(material.price) })
                : t("material.status.need", { price: formatNumber(material.price - save.coins) });

        card.innerHTML = `
          <span class="material-preview" data-material="${material.id}"></span>
          <span class="material-card-copy">
            <strong>${t(`material.${material.id}.name`)}</strong>
            <span>${isCustom ? customSkinDetail(owned) : t(`material.${material.id}.detail`)}</span>
          </span>
          <span class="material-card-status">${status}</span>
        `;
        target.appendChild(card);
      });
    });
  }

  function customSkinStatus(active, owned, canBuy) {
    if (active && owned) {
      return canBuy
        ? t("skin.replaceHint", { price: formatNumber(customSkinPrice()) })
        : t("material.status.need", { price: formatNumber(CUSTOM_SKIN_PRICE - save.coins) });
    }
    if (owned) {
      return t("material.status.owned");
    }
    if (canBuy) {
      return t("skin.uploadButton");
    }
    return t("material.status.need", { price: formatNumber(CUSTOM_SKIN_PRICE - save.coins) });
  }

  function customSkinDetail(owned) {
    return owned
      ? t("skin.replaceHint", { price: formatNumber(customSkinPrice()) })
      : t("skin.uploadHint", { price: formatNumber(customSkinPrice()) });
  }

  function handleMaterialClick(event) {
    const card = event.target.closest("[data-material]");
    if (!card) {
      return;
    }

    const materialId = card.dataset.material;
    const material = BLOCK_MATERIALS.find((item) => item.id === materialId);
    if (!material) {
      return;
    }

    if (materialId === "custom") {
      handleCustomSkinClick();
      return;
    }

    if (!isMaterialOwned(materialId)) {
      if (!isDeveloperFreeShop() && save.coins < material.price) {
        showToast(t("toast.notEnoughCoins"), t("material.status.need", { price: formatNumber(material.price - save.coins) }));
        playSound("error");
        return;
      }

      if (!isDeveloperFreeShop()) {
        save.coins -= material.price;
      }
      save.ownedMaterials.push(materialId);
      save.selectedMaterial = materialId;
      showToast(t("toast.materialBought"), t(`material.${materialId}.name`));
      playSound("reward");
    } else {
      save.selectedMaterial = materialId;
      showToast(t("toast.materialSelected"), t(`material.${materialId}.name`));
      playSound("tap");
    }

    applySelectedMaterialToGame();
    saveGame();
    updateAllStaticUi();
    renderPieces();
    syncBoard();
  }

  function handleCustomSkinClick() {
    const owned = hasCustomSkin();
    const active = selectedMaterialId() === "custom";

    if (owned && !active) {
      save.selectedMaterial = "custom";
      applySelectedMaterialToGame();
      saveGame();
      updateAllStaticUi();
      renderPieces();
      syncBoard();
      showToast(t("toast.materialSelected"), t("material.custom.name"));
      playSound("tap");
      return;
    }

    requestCustomSkinUpload();
  }

  function requestCustomSkinUpload() {
    const price = customSkinPrice();
    if (save.coins < price) {
      showToast(t("toast.notEnoughCoins"), t("material.status.need", { price: formatNumber(CUSTOM_SKIN_PRICE - save.coins) }));
      playSound("error");
      return;
    }

    if (!dom.customSkinInput) {
      showToast(t("toast.skinUploadFailed"), t("skin.photoOnly"));
      playSound("error");
      return;
    }

    dom.customSkinInput.value = "";
    dom.customSkinInput.click();
  }

  async function handleCustomSkinFileChange(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) {
      return;
    }

    if (!CUSTOM_SKIN_TYPES.has(file.type)) {
      showToast(t("toast.photoOnly"), t("skin.photoOnly"));
      playSound("error");
      return;
    }

    const price = customSkinPrice();
    if (save.coins < price) {
      showToast(t("toast.notEnoughCoins"), t("material.status.need", { price: formatNumber(CUSTOM_SKIN_PRICE - save.coins) }));
      playSound("error");
      return;
    }

    showStatus(t("skin.processing"));

    try {
      const skinData = await imageFileToSkinData(file);
      save.coins -= price;
      save.customSkinData = skinData;
      if (!save.ownedMaterials.includes("custom")) {
        save.ownedMaterials.push("custom");
      }
      save.selectedMaterial = "custom";
      applySelectedMaterialToGame();
      saveGame();
      updateAllStaticUi();
      renderPieces();
      syncBoard();
      showToast(t("toast.skinUploaded"), t("material.custom.name"));
      playSound("reward");
    } catch (error) {
      showToast(t("toast.skinUploadFailed"), t("skin.photoOnly"));
      playSound("error");
    }
  }

  async function imageFileToSkinData(file) {
    const dataUrl = await readFileAsDataUrl(file);
    const image = await loadImage(dataUrl);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const side = CUSTOM_SKIN_SIZE;
    canvas.width = side;
    canvas.height = side;

    const scale = Math.max(side / image.width, side / image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    const x = (side - width) / 2;
    const y = (side - height) / 2;

    context.fillStyle = "#10131a";
    context.fillRect(0, 0, side, side);
    context.drawImage(image, x, y, width, height);
    return canvas.toDataURL("image/jpeg", 0.78);
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener("load", () => resolve(String(reader.result || "")), { once: true });
      reader.addEventListener("error", reject, { once: true });
      reader.readAsDataURL(file);
    });
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener("load", () => resolve(image), { once: true });
      image.addEventListener("error", reject, { once: true });
      image.src = src;
    });
  }

  function applySelectedMaterialToGame() {
    const material = selectedMaterialId();
    state.pieces.forEach((piece) => {
      if (piece && !piece.used) {
        piece.material = material;
      }
    });
    state.board.forEach((row) => {
      row.forEach((block) => {
        if (block) {
          block.material = material;
        }
      });
    });
  }

  function handleDifficultyClick(event) {
    const button = event.target.closest("[data-difficulty]");
    if (!button) {
      return;
    }

    const difficulty = button.dataset.difficulty;
    if (!(difficulty in DIFFICULTIES)) {
      return;
    }

    save.settings.difficulty = difficulty;
    state.difficulty = difficulty;
    saveGame();
    updateAllStaticUi();
    showToast(t("toast.difficulty"), t(`difficulty.${difficulty}.label`));
    playSound("tap");
  }

  function handleLanguageChange(event) {
    const language = event.target.value;
    if (!Object.prototype.hasOwnProperty.call(I18N, language)) {
      return;
    }

    save.settings.language = language;
    saveGame();
    refreshLanguageUi();
    broadcastLanguageChange(language);
    showToast(t("toast.language"), languageMeta(language).name);
    playSound("tap");
  }

  function setupLanguageSync() {
    if (!("BroadcastChannel" in window)) {
      return;
    }

    try {
      languageChannel = new BroadcastChannel(LANGUAGE_CHANNEL);
      languageChannel.addEventListener("message", (event) => {
        const language = event.data && event.data.language;
        applyExternalLanguage(language);
      });
    } catch (error) {
      languageChannel = null;
    }
  }

  function broadcastLanguageChange(language) {
    if (!languageChannel) {
      return;
    }

    languageChannel.postMessage({ language });
  }

  function refreshLanguageUi() {
    updateAllStaticUi();
    updateMenuUi();
    renderAchievements();
    if (isModalActive("developerModal") || isModalActive("developerLoginModal")) {
      updateDeveloperUi();
    }
  }

  function applyExternalLanguage(language) {
    if (!Object.prototype.hasOwnProperty.call(I18N, language) || language === save.settings.language) {
      return;
    }

    save.settings.language = language;
    refreshLanguageUi();
    showToast(t("toast.language"), languageMeta(language).name);
  }

  function handleStorageSync(event) {
    if (event.key !== STORAGE_KEY || !event.newValue) {
      return;
    }

    const incoming = readStoredSave();
    const language = incoming && incoming.settings ? incoming.settings.language : "";
    applyExternalLanguage(language);
  }

  function toggleSound() {
    save.settings.sound = !save.settings.sound;
    saveGame();
    updateSoundUi();
    if (save.settings.sound) {
      ensureAudio();
      playSound("tap");
    }
  }

  function renderAchievements() {
    dom.achievementList.innerHTML = "";
    ACHIEVEMENTS.forEach((achievement) => {
      const unlocked = Boolean(save.achievements[achievement.id]);
      const copy = achievementCopy(achievement.id);
      const item = document.createElement("div");
      item.className = `achievement-item${unlocked ? " unlocked" : ""}`;
      const status = unlocked ? t("achievements.unlocked", { date: save.achievements[achievement.id].date }) : copy.detail;
      item.innerHTML = `
        <div class="achievement-icon">${achievement.icon}</div>
        <div class="achievement-copy">
          <strong>${copy.title}</strong>
          <span>${status}</span>
        </div>
      `;
      dom.achievementList.appendChild(item);
    });
  }

  function checkAchievements() {
    let changed = false;

    ACHIEVEMENTS.forEach((achievement) => {
      if (!save.achievements[achievement.id] && achievement.test(save)) {
        save.achievements[achievement.id] = { date: localDateKey() };
        changed = true;
        showToast(t("toast.achievement"), achievementCopy(achievement.id).title);
        playSound("achievement");
      }
    });

    if (changed) {
      saveGame();
      renderAchievements();
    }
  }

  function winterEventSave() {
    if (!save.events) {
      save.events = {};
    }
    if (!save.events[WINTER_EVENT_ID]) {
      save.events[WINTER_EVENT_ID] = { score: 0, claimedGoals: [], claimedAt: "" };
    }
    if (!Array.isArray(save.events[WINTER_EVENT_ID].claimedGoals)) {
      save.events[WINTER_EVENT_ID].claimedGoals = [];
    }
    return save.events[WINTER_EVENT_ID];
  }

  function isJulyEventActive(date = new Date()) {
    return date >= JULY_EVENT_START && date < JULY_EVENT_END;
  }

  function isWinterEventActive(date = new Date()) {
    return date >= WINTER_EVENT_START && date < WINTER_EVENT_END;
  }

  function isGoldenBlockFeatureActive(date = new Date()) {
    return isJulyEventActive(date);
  }

  function randomGoldenBlockIndex(force = false) {
    if (!force && !isGoldenBlockFeatureActive()) {
      return -1;
    }

    const emptyIndices = [];
    for (let row = 0; row < BOARD_SIZE; row += 1) {
      for (let col = 0; col < BOARD_SIZE; col += 1) {
        if (!state.board[row][col]) {
          emptyIndices.push(indexFor(row, col));
        }
      }
    }

    return emptyIndices.length > 0 ? randomFrom(emptyIndices) : -1;
  }

  function spawnGoldenBlock(force = false) {
    state.goldenBlockIndex = randomGoldenBlockIndex(force);
    syncGoldenBlock();
  }

  function syncGoldenBlock() {
    const language = currentLanguageCode();
    const index = state.goldenBlockIndex;
    const active = index >= 0
      && (isGoldenBlockFeatureActive() || save.developerUnlocked)
      && state.board[Math.floor(index / BOARD_SIZE)][index % BOARD_SIZE] === null;
    const nextIndex = active ? index : -1;
    if (nextIndex === renderedGoldenBlockIndex && language === renderedGoldenBlockLanguage) {
      return;
    }

    const changedIndices = new Set([renderedGoldenBlockIndex, nextIndex]);
    changedIndices.forEach((cellIndex) => {
      if (cellIndex < 0 || cellIndex >= cellEls.length) {
        return;
      }
      const cell = cellEls[cellIndex];
      const isGolden = cellIndex === nextIndex;
      cell.classList.toggle("golden-bonus", isGolden);
      cell.tabIndex = isGolden ? 0 : -1;
      if (isGolden) {
        cell.setAttribute("aria-label", t("toast.goldenBlock"));
      } else {
        cell.removeAttribute("aria-label");
      }
    });
    renderedGoldenBlockIndex = nextIndex;
    renderedGoldenBlockLanguage = language;
  }

  function handleGoldenBlockClick(event) {
    const cell = event.target.closest(".cell.golden-bonus");
    if (!cell || !dom.board.contains(cell)) {
      return;
    }

    claimGoldenBlock(Number(cell.dataset.index));
  }

  function handleGoldenBlockKeydown(event) {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    const cell = event.target.closest(".cell.golden-bonus");
    if (!cell || !dom.board.contains(cell)) {
      return;
    }

    event.preventDefault();
    claimGoldenBlock(Number(cell.dataset.index));
  }

  function claimGoldenBlock(index) {
    if (
      index !== state.goldenBlockIndex
      || !state.running
      || state.paused
      || state.busy
      || state.gameOver
      || (!isGoldenBlockFeatureActive() && !save.developerUnlocked)
    ) {
      return;
    }

    state.goldenBlockIndex = -1;
    save.coins += GOLDEN_BLOCK_REWARD;
    saveGame();
    updateRuntimeUi();
    showToast(t("toast.goldenBlock"), t("toast.goldenBlockReward", {
      amount: formatNumber(GOLDEN_BLOCK_REWARD)
    }));
    showScorePop(GOLDEN_BLOCK_REWARD, getBoardCenterPoint([index]), t("toast.coins"));
    spawnClearParticles([index], "#ffd166");
    playSound("reward");
  }

  function formatEventDuration(ms) {
    const totalMinutes = Math.max(0, Math.floor(ms / 60000));
    const days = Math.floor(totalMinutes / 1440);
    const hours = Math.floor((totalMinutes % 1440) / 60);
    const minutes = totalMinutes % 60;
    const compact = currentLanguageCode() === "ru" || currentLanguageCode() === "uk";

    if (days > 0) {
      return compact ? `${days} д ${hours} ч` : `${days}d ${hours}h`;
    }
    if (hours > 0) {
      return compact ? `${hours} ч ${minutes} мин` : `${hours}h ${minutes}m`;
    }
    return compact ? `${minutes} мин` : `${minutes}m`;
  }

  function updateWinterEventTimerUi() {
    if (!dom.eventStatus || !dom.eventTimer) {
      return;
    }

    const now = new Date();
    const active = isWinterEventActive(now);
    document.body.classList.toggle("winter-event-active", active);
    if (!active && now >= WINTER_CALENDAR_END && isModalActive("winterCalendarModal")) {
      closeModalWithReturn("winterCalendarModal");
    }
    if (now < WINTER_EVENT_START) {
      dom.eventStatus.textContent = t("event.statusSoon");
      dom.eventTimer.textContent = t("event.timerStarts", { time: formatEventDuration(WINTER_EVENT_START - now) });
    } else if (now >= WINTER_EVENT_END) {
      dom.eventStatus.textContent = t("event.statusEnded");
      dom.eventTimer.textContent = t("event.timerEnded");
    } else {
      dom.eventStatus.textContent = t("event.statusActive");
      dom.eventTimer.textContent = t("event.timerEnds", { time: formatEventDuration(WINTER_EVENT_END - now) });
    }
  }

  function startWinterEventTicker() {
    if (eventTicker) {
      return;
    }
    updateWinterEventTimerUi();
    eventTicker = window.setInterval(() => {
      updateWinterEventTimerUi();
      updateEventButton();
    }, 1000);
  }

  function updateUpdatesUi() {
    if (!dom.nextUpdateStatus || !dom.nextUpdateTimer || !dom.nextUpdateDate) {
      return;
    }

    const now = new Date();
    dom.nextUpdateDate.textContent = t("updates.dateValue");
    if (now < UPDATE_RELEASE_AT) {
      dom.nextUpdateStatus.textContent = t("updates.statusSoon");
      dom.nextUpdateTimer.textContent = t("updates.timerSoon", { time: formatEventDuration(UPDATE_RELEASE_AT - now) });
    } else {
      dom.nextUpdateStatus.textContent = t("updates.statusReleased");
      dom.nextUpdateTimer.textContent = t("updates.timerReleased");
    }
  }

  function startUpdatesTicker() {
    if (updatesTicker) {
      return;
    }
    updateUpdatesUi();
    updatesTicker = window.setInterval(() => {
      updateUpdatesUi();
      updateLeaderboardAccessUi();
    }, 1000);
  }

  function availableWinterEventGoals(goalScore = null) {
    const eventSave = winterEventSave();
    return WINTER_EVENT_GOALS.filter((goal) => {
      const matchesGoal = goalScore === null || goal.score === goalScore;
      return matchesGoal && eventSave.score >= goal.score && !eventSave.claimedGoals.includes(goal.score);
    });
  }

  function updateEventButton() {
    if (!dom.eventButton) {
      return;
    }
    dom.eventButton.textContent = isWinterEventActive() && availableWinterEventGoals().length > 0 ? t("menu.eventReady") : t("menu.event");
  }

  function addWinterEventScore(points) {
    if (!points || !isWinterEventActive()) {
      return;
    }

    const eventSave = winterEventSave();
    const previousScore = eventSave.score;
    eventSave.score += Math.max(0, Math.round(points));
    const reachedGoals = WINTER_EVENT_GOALS.filter((goal) => previousScore < goal.score && eventSave.score >= goal.score);

    if (reachedGoals.length > 0) {
      const latestGoal = reachedGoals[reachedGoals.length - 1];
      showToast(t("toast.event"), t("event.goalReached", { score: formatNumber(latestGoal.score) }));
      playSound("achievement");
    }
  }

  function updateWinterEventUi() {
    if (!dom.eventProgressBar || !dom.eventGoals || !dom.eventGoalText || !dom.eventProgressText || !dom.eventReward || !dom.claimEventButton) {
      updateEventButton();
      return;
    }

    const eventSave = winterEventSave();
    const displayScore = Math.min(eventSave.score, WINTER_EVENT_MAX_GOAL);
    const progress = WINTER_EVENT_MAX_GOAL > 0 ? displayScore / WINTER_EVENT_MAX_GOAL * 100 : 0;
    const totalReward = WINTER_EVENT_GOALS.reduce((sum, goal) => sum + goal.reward, 0);
    const canClaimAny = availableWinterEventGoals().length > 0 && isWinterEventActive();

    updateWinterEventTimerUi();
    dom.eventGoalText.textContent = t("event.goalText");
    dom.eventProgressBar.style.width = `${Math.min(100, progress)}%`;
    dom.eventProgressText.textContent = `${formatNumber(displayScore)} / ${formatNumber(WINTER_EVENT_MAX_GOAL)}`;
    dom.eventReward.textContent = t("event.reward", { amount: formatNumber(totalReward) });
    dom.claimEventButton.disabled = !canClaimAny;
    dom.claimEventButton.textContent = canClaimAny ? t("event.claimAll") : t("event.noRewards");
    renderWinterEventGoals();
    updateEventButton();
  }

  function renderWinterEventGoals() {
    const eventSave = winterEventSave();
    dom.eventGoals.innerHTML = "";

    WINTER_EVENT_GOALS.forEach((goal) => {
      const reached = eventSave.score >= goal.score;
      const claimed = eventSave.claimedGoals.includes(goal.score);
      const claimable = reached && !claimed && isWinterEventActive();
      const item = document.createElement("div");
      item.className = `event-goal${reached ? " reached" : ""}${claimed ? " claimed" : ""}`;

      const buttonText = claimed
        ? t("event.claimed")
        : claimable
          ? t("event.claim")
          : reached && new Date() >= WINTER_EVENT_END
            ? t("event.statusEnded")
            : new Date() < WINTER_EVENT_START
              ? t("event.statusSoon")
              : t("event.locked", { score: formatNumber(goal.score) });

      item.innerHTML = `
        <div>
          <strong>${formatNumber(goal.score)}</strong>
          <span>${t("event.reward", { amount: formatNumber(goal.reward) })}</span>
        </div>
        <button type="button" data-winter-goal="${goal.score}" ${claimable ? "" : "disabled"}>${buttonText}</button>
      `;
      dom.eventGoals.appendChild(item);
    });
  }

  function handleWinterEventGoalClick(event) {
    const button = event.target.closest("[data-winter-goal]");
    if (!button) {
      return;
    }
    claimWinterEventRewards(Number(button.dataset.winterGoal));
  }

  function claimWinterEventRewards(goalScore = null) {
    if (!isWinterEventActive()) {
      playSound("error");
      updateWinterEventUi();
      return;
    }

    const eventSave = winterEventSave();
    const goals = availableWinterEventGoals(goalScore);
    if (goals.length === 0) {
      playSound("error");
      updateWinterEventUi();
      return;
    }

    const reward = goals.reduce((sum, goal) => sum + goal.reward, 0);
    goals.forEach((goal) => {
      eventSave.claimedGoals.push(goal.score);
    });
    eventSave.claimedGoals = [...new Set(eventSave.claimedGoals)];
    eventSave.claimedAt = localDateKey();
    save.coins += reward;
    saveGame();
    showToast(t("toast.event"), t("event.rewardToast", { amount: formatNumber(reward) }));
    playSound("reward");
    updateAllStaticUi();
  }

  function winterCalendarSave() {
    if (!save.winterCalendar || typeof save.winterCalendar !== "object") {
      save.winterCalendar = { lastVisitDate: "", streak: 0, visitedDates: [], claimedDates: [] };
    }
    return save.winterCalendar;
  }

  function registerWinterCalendarVisit() {
    if (!isWinterEventActive()) {
      return false;
    }

    const calendar = winterCalendarSave();
    const today = localDateKey();
    if (calendar.lastVisitDate === today) {
      return false;
    }

    calendar.streak = calendar.lastVisitDate === localDateKey(-1)
      ? Math.min(365, calendar.streak + 1)
      : 1;
    calendar.lastVisitDate = today;
    calendar.visitedDates = [...new Set([...calendar.visitedDates, today])].slice(-40);
    saveGame();
    return true;
  }

  function winterCalendarRewardAmount() {
    const streak = Math.max(1, winterCalendarSave().streak);
    return Math.min(WINTER_CALENDAR_REWARD_MAX, streak * WINTER_CALENDAR_REWARD_PER_DAY);
  }

  function showWinterCalendarOnEntry() {
    if (!registerWinterCalendarVisit()) {
      return;
    }

    updateWinterCalendarUi();
    openModal("winterCalendarModal", "mainMenu");
  }

  function updateWinterCalendarUi() {
    if (!dom.winterCalendarClaimButton || !dom.winterCalendarGrid) {
      return;
    }

    const calendar = winterCalendarSave();
    const today = localDateKey();
    const amount = winterCalendarRewardAmount();
    const claimed = calendar.claimedDates.includes(today);
    const eligible = calendar.lastVisitDate === today && isWinterEventActive();

    dom.winterCalendarStreakValue.textContent = formatNumber(calendar.streak);
    dom.winterCalendarRewardValue.textContent = `+${formatNumber(amount)}`;
    dom.winterCalendarClaimButton.disabled = claimed || !eligible;
    dom.winterCalendarClaimButton.textContent = claimed
      ? t("winterCalendar.claimed")
      : t("winterCalendar.claim", { amount: formatNumber(amount) });
    dom.winterCalendarMessage.textContent = claimed ? t("winterCalendar.claimed") : "";
    if (dom.winterCalendarRange) {
      const rangeEnd = new Date(WINTER_CALENDAR_END);
      rangeEnd.setDate(rangeEnd.getDate() - 1);
      const rangeFormatter = new Intl.DateTimeFormat(languageMeta().locale, { day: "numeric", month: "short" });
      dom.winterCalendarRange.textContent = `${rangeFormatter.format(WINTER_CALENDAR_START)} — ${rangeFormatter.format(rangeEnd)}`;
    }
    renderWinterCalendar();
  }

  function renderWinterCalendar() {
    const container = dom.winterCalendarGrid;
    container.innerHTML = "";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayKey = localDateKey();
    const calendar = winterCalendarSave();
    const locale = languageMeta().locale;
    const weekdayFormatter = new Intl.DateTimeFormat(locale, { weekday: "short" });
    const firstWeekday = new Date(WINTER_CALENDAR_START);
    const weekdays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(firstWeekday);
      date.setDate(firstWeekday.getDate() + index);
      return weekdayFormatter.format(date);
    });
    const weekdayRow = document.createElement("div");
    weekdayRow.className = "winter-calendar-weekdays";
    weekdayRow.setAttribute("role", "row");
    weekdays.forEach((weekday) => {
      const label = document.createElement("span");
      label.setAttribute("role", "columnheader");
      label.textContent = weekday;
      weekdayRow.appendChild(label);
    });
    container.appendChild(weekdayRow);

    const days = document.createElement("div");
    days.className = "winter-calendar-days";
    const leadingDays = (firstWeekday.getDay() + 6) % 7;
    for (let index = 0; index < leadingDays; index += 1) {
      const empty = document.createElement("span");
      empty.className = "winter-calendar-day-empty";
      empty.setAttribute("aria-hidden", "true");
      days.appendChild(empty);
    }

    for (let date = new Date(WINTER_CALENDAR_START); date < WINTER_CALENDAR_END; date.setDate(date.getDate() + 1)) {
      const currentDate = new Date(date);
      const key = localDateKeyFor(currentDate);
      const future = currentDate > today;
      const visited = calendar.visitedDates.includes(key);
      const claimed = calendar.claimedDates.includes(key);
      const dateLabel = currentDate.toLocaleDateString(locale, { day: "numeric", month: "long" });
      const tile = document.createElement("div");
      tile.className = [
        "winter-calendar-day",
        future ? "future" : "",
        key === todayKey ? "today" : "",
        visited ? "visited" : "",
        claimed ? "claimed" : ""
      ].filter(Boolean).join(" ");
      tile.setAttribute("role", "gridcell");
      tile.setAttribute("aria-label", claimed
        ? t("winterCalendar.dayClaimed", { date: dateLabel })
        : visited
          ? t("winterCalendar.dayVisited", { date: dateLabel })
          : dateLabel);

      const number = document.createElement("span");
      number.className = "winter-calendar-day-number";
      number.textContent = String(currentDate.getDate());
      const mark = document.createElement("span");
      mark.className = "winter-calendar-day-mark";
      mark.textContent = claimed ? "✓" : visited ? "✦" : future ? "❄" : "";
      tile.append(number, mark);
      days.appendChild(tile);
    }

    container.appendChild(days);
  }

  function claimWinterCalendarReward() {
    const calendar = winterCalendarSave();
    const today = localDateKey();
    if (!isWinterEventActive() || calendar.lastVisitDate !== today || calendar.claimedDates.includes(today)) {
      playSound("error");
      updateWinterCalendarUi();
      return;
    }

    const amount = winterCalendarRewardAmount();
    calendar.claimedDates = [...new Set([...calendar.claimedDates, today])].slice(-40);
    save.coins += amount;
    saveGame();
    updateAllStaticUi();
    showToast(t("toast.coins"), `+${formatNumber(amount)} ${t("score.coins")}`);
    closeModalWithReturn("winterCalendarModal");
    playSound("reward");
  }

  function canClaimDaily() {
    return save.lastDailyClaim !== localDateKey();
  }

  function previewDailyStreak() {
    if (!canClaimDaily()) {
      return save.dailyStreak;
    }
    return save.lastDailyClaim === localDateKey(-1) ? save.dailyStreak + 1 : 1;
  }

  function dailyRewardAmount() {
    return 200 + Math.min(previewDailyStreak(), 7) * 50;
  }

  function updateDailyUi() {
    const canClaim = canClaimDaily();
    const amount = dailyRewardAmount();
    dom.dailyTitle.textContent = canClaim ? t("daily.ready") : t("daily.claimed");
    dom.dailyRewardAmount.textContent = `+${formatNumber(amount)}`;
    dom.dailyStreakValue.textContent = formatNumber(save.dailyStreak);
    dom.dailyBankedValue.textContent = formatNumber(save.dailyBonusBank);
    dom.claimDailyButton.disabled = !canClaim;
    dom.claimDailyButton.textContent = canClaim ? t("daily.claim") : t("daily.claimedButton");
  }

  function claimDailyReward() {
    if (!canClaimDaily()) {
      playSound("error");
      return;
    }

    const today = localDateKey();
    const streak = save.lastDailyClaim === localDateKey(-1) ? save.dailyStreak + 1 : 1;
    const amount = 200 + Math.min(streak, 7) * 50;

    save.lastDailyClaim = today;
    save.dailyStreak = streak;
    save.dailyBonusBank += amount;
    saveGame();
    showToast(t("toast.dailyReward"), t("toast.dailyBanked", { amount: formatNumber(amount) }));
    playSound("reward");
    updateAllStaticUi();
    checkAchievements();

    if (state.running && !state.gameOver) {
      applyBankedDailyBonus();
    }
  }

  function applyBankedDailyBonus() {
    if (!state.running || state.gameOver || save.dailyBonusBank <= 0) {
      return;
    }

    const bonus = save.dailyBonusBank;
    save.dailyBonusBank = 0;
    saveGame();
    addScore(bonus, t("score.bonus"), null);
    showStatus(t("status.dailyBonus"));
    updateAllStaticUi();
  }

  function showToast(title, message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `<strong>${title}</strong><span>${message}</span>`;
    dom.toastStack.appendChild(toast);
    window.setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(10px)";
      window.setTimeout(() => toast.remove(), 180);
    }, 2600);
  }

  function showStatus(text) {
    dom.statusRibbon.textContent = text;
    dom.statusRibbon.classList.add("show");
    clearTimeout(dom.statusRibbon._timer);
    dom.statusRibbon._timer = window.setTimeout(() => {
      dom.statusRibbon.classList.remove("show");
    }, 1200);
  }

  function resizeParticleCanvas() {
    if (!dom.particleCanvas || !canvasContext) {
      return;
    }

    if (state.performanceLite) {
      dom.particleCanvas.width = 1;
      dom.particleCanvas.height = 1;
      canvasContext.clearRect(0, 0, 1, 1);
      return;
    }

    const dpr = Math.max(1, Math.min(1.5, window.devicePixelRatio || 1));
    dom.particleCanvas.width = Math.floor(window.innerWidth * dpr);
    dom.particleCanvas.height = Math.floor(window.innerHeight * dpr);
    canvasContext.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnClearParticles(indices, colorOverride = "") {
    if (!canvasContext || state.performanceLite) {
      return;
    }

    const first = cellEls[0].getBoundingClientRect();
    const lastColumn = cellEls[BOARD_SIZE - 1].getBoundingClientRect();
    const lastRow = cellEls[(BOARD_SIZE - 1) * BOARD_SIZE].getBoundingClientRect();
    const stepX = (lastColumn.left - first.left) / (BOARD_SIZE - 1);
    const stepY = (lastRow.top - first.top) / (BOARD_SIZE - 1);
    const particleIndices = indices.slice(0, 12);
    particleIndices.forEach((index) => {
      const block = state.board[Math.floor(index / BOARD_SIZE)][index % BOARD_SIZE];
      const color = colorOverride || (block && block.color ? block.color : randomFrom(COLORS));
      const x = first.left + first.width / 2 + (index % BOARD_SIZE) * stepX;
      const y = first.top + first.height / 2 + Math.floor(index / BOARD_SIZE) * stepY;

      for (let i = 0; i < 2; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 3.2;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          size: 2 + Math.random() * 4,
          life: 340 + Math.random() * 170,
          maxLife: 510,
          color,
          spin: (Math.random() - 0.5) * 0.18,
          rotation: Math.random() * Math.PI
        });
      }
    });

    if (particles.length > 80) {
      particles = particles.slice(-80);
    }

    if (!particleFrame) {
      lastParticleTime = performance.now();
      particleFrame = requestAnimationFrame(tickParticles);
    }
  }

  function tickParticles(now) {
    if (!canvasContext || state.performanceLite) {
      stopParticles();
      return;
    }

    const delta = Math.min(32, now - lastParticleTime || 16);
    lastParticleTime = now;
    canvasContext.clearRect(0, 0, window.innerWidth, window.innerHeight);

    particles = particles.filter((particle) => {
      particle.life -= delta;
      if (particle.life <= 0) {
        return false;
      }

      particle.vy += 0.06 * delta / 16;
      particle.x += particle.vx * delta / 16;
      particle.y += particle.vy * delta / 16;
      particle.rotation += particle.spin * delta / 16;
      const alpha = Math.max(0, particle.life / particle.maxLife);

      canvasContext.save();
      canvasContext.globalAlpha = alpha;
      canvasContext.translate(particle.x, particle.y);
      canvasContext.rotate(particle.rotation);
      canvasContext.fillStyle = particle.color;
      canvasContext.shadowBlur = 0;
      canvasContext.shadowColor = particle.color;
      canvasContext.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
      canvasContext.restore();
      return true;
    });

    if (particles.length > 0) {
      particleFrame = requestAnimationFrame(tickParticles);
    } else {
      particleFrame = 0;
      canvasContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function stopParticles() {
    if (particleFrame) {
      cancelAnimationFrame(particleFrame);
      particleFrame = 0;
    }
    particles = [];
    if (canvasContext) {
      canvasContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function ensureAudio() {
    if (!save.settings.sound) {
      return null;
    }

    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) {
      return null;
    }

    if (!audioContext) {
      audioContext = new AudioCtor();
    }

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    return audioContext;
  }

  function playSound(type) {
    if (!save.settings.sound) {
      return;
    }

    const context = ensureAudio();
    if (!context) {
      return;
    }

    const now = context.currentTime;
    const patterns = {
      tap: [[420, 0, 0.05, "sine", 0.025]],
      start: [[330, 0, 0.08, "triangle", 0.035], [520, 0.08, 0.08, "triangle", 0.035]],
      place: [[380, 0, 0.055, "triangle", 0.03], [590, 0.055, 0.07, "triangle", 0.025]],
      clear: [[520, 0, 0.06, "sine", 0.034], [720, 0.06, 0.08, "sine", 0.032], [940, 0.13, 0.09, "sine", 0.03]],
      combo: [[420, 0, 0.05, "square", 0.025], [640, 0.06, 0.06, "square", 0.025], [880, 0.12, 0.08, "square", 0.022], [1160, 0.2, 0.11, "triangle", 0.026]],
      reward: [[470, 0, 0.08, "sine", 0.035], [705, 0.09, 0.08, "sine", 0.035], [940, 0.18, 0.12, "sine", 0.03]],
      achievement: [[660, 0, 0.08, "triangle", 0.03], [990, 0.09, 0.1, "triangle", 0.03]],
      gameover: [[250, 0, 0.14, "sawtooth", 0.025], [180, 0.14, 0.18, "sawtooth", 0.02]],
      error: [[180, 0, 0.08, "square", 0.018]]
    };

    (patterns[type] || patterns.tap).forEach(([frequency, delay, duration, wave, volume]) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = wave;
      oscillator.frequency.setValueAtTime(frequency, now + delay);
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(volume, now + delay + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now + delay);
      oscillator.stop(now + delay + duration + 0.02);
    });
  }

  function getBoardCenterPoint(indices) {
    if (!indices || indices.length === 0) {
      return null;
    }

    const first = cellEls[0].getBoundingClientRect();
    const lastColumn = cellEls[BOARD_SIZE - 1].getBoundingClientRect();
    const lastRow = cellEls[(BOARD_SIZE - 1) * BOARD_SIZE].getBoundingClientRect();
    const stepX = (lastColumn.left - first.left) / (BOARD_SIZE - 1);
    const stepY = (lastRow.top - first.top) / (BOARD_SIZE - 1);
    let averageRow = 0;
    let averageCol = 0;
    indices.forEach((index) => {
      averageRow += Math.floor(index / BOARD_SIZE);
      averageCol += index % BOARD_SIZE;
    });
    averageRow /= indices.length;
    averageCol /= indices.length;
    return {
      x: first.left + first.width / 2 + averageCol * stepX,
      y: first.top + first.height / 2 + averageRow * stepY
    };
  }

  function isInside(row, col) {
    return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
  }

  function indexFor(row, col) {
    return row * BOARD_SIZE + col;
  }

  function getCellEl(row, col) {
    return cellEls[indexFor(row, col)];
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  init();
})();
