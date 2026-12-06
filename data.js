/* Default Labels, Lists, Empty & Neutral Demo Data */
(function () {
  var G = [
    'linear-gradient(145deg, #EBCFD4 0%, #C68390 100%)',
    'linear-gradient(145deg, #DEE4C9 0%, #96A16E 100%)',
    'linear-gradient(145deg, #F1E1CE 0%, #C99B6B 100%)',
    'linear-gradient(145deg, #E5D5CC 0%, #A98A7C 100%)',
    'linear-gradient(145deg, #F3DFE3 0%, #C48A95 100%)',
    'linear-gradient(145deg, #D8DEC8 0%, #7F8A5C 100%)',
    'linear-gradient(145deg, #EAD9C7 0%, #B7865F 100%)',
    'linear-gradient(145deg, #E0D7D0 0%, #9E8E84 100%)'
  ];

  var DEFAULT_LABELS = {
    /* Общие и шапка */
    appTitle: '{content} space',
    appSubtitle: 'Планирование контента',
    weekPrefix: 'Неделя',
    weekShort: 'Нед',
    allWeeks: 'Все недели',
    allMonths: 'Все месяцы',
    sortLabel: 'Сортировка:',
    sortDateAsc: 'По дате (сначала ранние ↑)',
    sortDateDesc: 'По дате (сначала поздние ↓)',
    sortMonthAsc: 'По месяцам (Янв → Дек ↑)',
    sortMonthDesc: 'По месяцам (Дек → Янв ↓)',
    sortManual: 'Ручной порядок',
    monthOpenBtn: 'Открыть месяц →',
    monthEmpty: 'Записей пока нет',
    pcsSuffix: 'шт.',
    btnTheme: '🎨 Цвета',
    btnSettings: '⚙ Настройки',
    fieldItemColor: 'Цвет карточки',
    fieldCoverColor: 'Цвет фона обложки',
    carouselColorBtn: 'цвет',
    btnSave: 'Сохранить',
    btnCancel: 'Отмена',
    btnAdd: 'Добавить',
    btnEdit: 'Редактировать',
    btnEditShort: 'Ред.',
    btnDelete: 'Удалить',
    btnConfirmDelete: 'Да, удалить',
    confirmDeleteTitle: 'Подтверждение',
    confirmDeleteText: 'Удалить эту запись?',
    modalDefaultTitle: 'Редактирование',
    emptyNoDesc: 'Без описания',
    clientAddBtn: '+ Клиент',
    clientModalTitle: 'Настройка клиента',
    clientModalNew: 'Новый клиент',
    clientFieldName: 'Название клиента',
    clientFieldNiche: 'Подзаголовок / заметка',
    clientFieldColor: 'Цвет акцента',
    clientFieldCurrency: 'Своя валюта (пусто — общая)',

    /* Разделы навигации */
    nav_home: 'Главная',
    nav_visual: 'Визуал IG',
    nav_posts: 'Посты и Reels',
    nav_stories: 'Сторис',
    nav_tasks: 'Задачи',
    nav_threads: 'Threads',
    nav_telegram: 'Telegram',
    nav_payments: 'Оплаты',
    nav_analytics: 'Аналитика',
    nav_settings: 'Настройки',

    /* Главная */
    homeTitle: 'Сводка',
    homeWeeksUnit: 'недель',
    homeQuickBtn: '+ Новый пост',
    homeKpiPosts: 'Посты Instagram',
    homeKpiReels: 'Рилсы Instagram',
    homeKpiStories: 'Сторис (серии)',
    homeKpiMetaReady: 'готово / запланировано',
    homeKpiPayments: 'Ожидаемые оплаты',
    homeKpiPaidPrefix: 'получено:',
    homeTasksTitle: 'Ближайшие задачи',
    homeTasksAllBtn: 'Все задачи →',
    homeTasksEmpty: 'Все задачи выполнены',
    homePaymentsTitle: 'Ожидаемые оплаты',
    homePaymentsAllBtn: 'Таблица оплат →',
    homePaymentsEmpty: 'В этом месяце всё оплачено',
    homeWeeksTitle: 'Недели месяца',
    homeWeeksHint: 'Нажмите на раздел выше для детальной работы',
    homePostsShort: 'пост.',
    homeReelsShort: 'рилс.',
    homeDuePrefix: 'Дедлайн:',
    homePayDuePrefix: 'Срок:',
    homeOverdueTag: 'просрочено',

    /* Визуал */
    visualTitle: 'Визуал Instagram',
    visualSub: 'Перетаскивайте плитки для порядка · нажмите на пост, чтобы открыть кадры',
    visualScaleLabel: 'Размер',
    visualUploadBtn: '+ Загрузить обложки',
    visualAddIdeaBtn: '+ Идея',
    visualDropzone: 'Перетащите сюда изображения обложек или нажмите, чтобы добавить в ленту',
    visualFeedEmpty: 'Добавьте посты или перетащите идею справа',
    visualIdeasTitle: 'Идеи',
    visualIdeasAddBtn: '+ Добавить',
    visualIdeasHint: 'Перетащите обложку в ленту, чтобы взять в работу; назад сюда — чтобы отложить',
    visualIdeasEmpty: 'Пока пусто — добавьте идеи или перетащите пост сюда',
    visualIdeaModalTitle: 'Новая идея',
    visualIdeaFieldTitle: 'Заголовок / идея обложки',
    visualIdeaFieldCover: 'Обложка (файл, необязательно)',
    visualIdeaSubmit: 'Добавить в идеи',

    /* Посты, Reels и карусель */
    postsTitle: 'Посты и Reels',
    postsSub: 'Параллельное планирование постов и Reels · нажмите «Кадры» для редактора карусели',
    postsAddBtn: '+ Новый пост',
    postsFilterAll: 'Всё',
    postsFilterPosts: 'Посты',
    postsFilterReels: 'Reels',
    postsTypePost: 'Пост',
    postsTypeReel: '▶ Reels',
    postsEmptyWeek: 'На этой неделе публикаций пока нет',
    postsSlidesBtn: 'Кадры',
    postsModalNew: 'Новый пост',
    postsModalEdit: 'Редактировать пост',
    postsFieldDate: 'Дата публикации',
    postsFieldFormat: 'Формат',
    postsFieldTopic: 'Тема поста',
    postsFieldStatus: 'Статус',
    postsFieldCover: 'Обложка (файл)',
    postsFieldText: 'Текст поста (подпись)',
    postsSubmitNew: 'Создать пост',
    carouselTitle: 'Кадры',
    carouselPreviewBtn: 'Посмотреть карусель',
    carouselAddPhotoBtn: '+ фото',
    carouselAddEmptyBtn: '+ пустой кадр',
    carouselCoverBadge: 'обложка',
    carouselPhotoBtn: 'фото',
    carouselCoverBtn: 'обкл.',
    carouselSlideTitlePh: 'Заголовок кадра',
    carouselSlideBodyPh: 'Текст кадра...',
    carouselPreviewTitle: 'Просмотр карусели',
    carouselPrevBtn: '← Назад',
    carouselNextBtn: 'Вперёд →',
    carouselBackBtn: 'Вернуться к кадрам',

    /* Рилсы */
    reelsTitle: 'Instagram Reels',
    reelsSub: 'Идеи, хуки, сценарии и треки на месяц',
    reelsAddBtn: '+ Новый Reels',
    reelsEmpty: 'Рилсов на выбранный период пока нет',
    reelsModalNew: 'Новый Reels',
    reelsModalEdit: 'Редактировать Reels',
    reelsFieldDate: 'Дата',
    reelsFieldStatus: 'Статус',
    reelsFieldIdea: 'Идея ролика',
    reelsFieldHook: 'Хук',
    reelsFieldScript: 'Сценарий / раскадровка',
    reelsFieldSound: 'Звук / трек',
    reelsFieldCover: 'Обложка (файл)',
    reelsSubmitNew: 'Добавить Reels',

    /* Сторис */
    storiesTitle: 'Instagram Сторис',
    storiesSub: 'Планирование серий по дням недели',
    storiesAddBtn: '+ Серия сторис',
    storiesFreeDay: 'Свободный день',
    storiesModalNew: 'Новая серия сторис',
    storiesModalEdit: 'Редактировать сторис',
    storiesFieldDate: 'Дата',
    storiesFieldStatus: 'Статус',
    storiesFieldSeries: 'Серия / сюжет сторис',
    storiesDayMon: 'Пн',
    storiesDayTue: 'Вт',
    storiesDayWed: 'Ср',
    storiesDayThu: 'Чт',
    storiesDayFri: 'Пт',
    storiesDaySat: 'Сб',
    storiesDaySun: 'Вс',

    /* Задачи */
    tasksTitle: 'Важные задачи и напоминания',
    tasksSub: 'Просроченные задачи подсвечиваются автоматически',
    tasksAddBtn: '+ Новая задача',
    tasksFilterAll: 'Все',
    tasksFilterActive: 'Активные',
    tasksFilterOverdue: 'Просроченные',
    tasksFilterDone: 'Выполнено',
    tasksDuePrefix: 'До',
    tasksEmpty: 'Задач по выбранному фильтру нет',
    tasksModalNew: 'Новая задача',
    tasksModalEdit: 'Редактировать задачу',
    tasksFieldTitle: 'Задача / напоминание',
    tasksFieldDue: 'Дедлайн',
    tasksFieldPriority: 'Приоритет',

    /* Threads */
    threadsTitle: 'Threads',
    threadsSub: 'Короткие заметки, вопросы и идеи для обсуждений',
    threadsAddBtn: '+ Пост Threads',
    threadsEmpty: 'Запланированных постов в Threads пока нет',
    threadsCharsUnit: 'симв.',
    threadsModalNew: 'Новый пост в Threads',
    threadsModalEdit: 'Редактировать Threads',
    threadsFieldDate: 'Дата',
    threadsFieldStatus: 'Статус',
    threadsFieldText: 'Текст ветки (до 500 символов)',

    /* Telegram */
    telegramTitle: 'Telegram-канал',
    telegramSub: 'Редакционный план публикаций',
    telegramAddBtn: '+ Пост Telegram',
    telegramEmpty: 'Публикаций для Telegram пока нет',
    telegramColDate: 'Дата',
    telegramColPost: 'Пост',
    telegramColType: 'Тип',
    telegramColStatus: 'Статус',
    telegramModalNew: 'Новый пост в Telegram',
    telegramModalEdit: 'Редактировать пост Telegram',
    telegramFieldDate: 'Дата',
    telegramFieldType: 'Тип поста',
    telegramFieldTitle: 'Пост / тезисы',
    telegramFieldStatus: 'Статус',

    /* Оплаты */
    paymentsTitle: 'Таблица оплат',
    paymentsSub: 'Контроль счетов и поступлений за месяц',
    paymentsAddBtn: '+ Добавить оплату',
    paymentsKpiTotal: 'Итого за месяц',
    paymentsKpiTotalMeta: 'всего выставлено',
    paymentsKpiPaid: 'Уже оплачено',
    paymentsKpiPaidMeta: 'поступило на счёт',
    paymentsKpiRemain: 'Осталось получить',
    paymentsKpiRemainMeta: 'ожидается оплата',
    paymentsColService: 'Услуга / период',
    paymentsColAmount: 'Сумма',
    paymentsColInvoice: 'Дата счёта',
    paymentsColDue: 'Срок',
    paymentsColStatus: 'Статус',
    paymentsEmpty: 'Записей об оплате за этот месяц пока нет',
    paymentsModalNew: 'Новая запись об оплате',
    paymentsModalEdit: 'Редактировать оплату',
    paymentsFieldService: 'Услуга / период',
    paymentsFieldAmount: 'Сумма',
    paymentsFieldStatus: 'Статус',
    paymentsFieldInvoice: 'Дата счёта',
    paymentsFieldDue: 'Срок оплаты',

    /* Аналитика */
    analyticsTitle: 'Аналитика за месяц',
    analyticsSub: 'Ключевые метрики, динамика по неделям и сравнение с прошлым месяцем',
    analyticsEditBtn: '✎ Внести цифры',
    analyticsAddMetricBtn: '+ Метрика',
    analyticsModalTitle: 'Редактировать аналитику месяца',
    analyticsSubmit: 'Сохранить показатели',
    analyticsNoPrev: 'нет данных за прошлый мес.',
    analyticsVsPrev: 'к прошл. мес.',
    analyticsFollowersStart: 'Подписчики (начало)',
    analyticsFollowersEnd: 'Подписчики (конец)',
    analyticsStartPrefix: 'старт:',
    analyticsGrowthPrefix: 'прирост:',
    analyticsChartTitle: 'Динамика по неделям',
    analyticsChartCur: 'Текущий',
    analyticsChartPrev: 'Прошлый',
    analyticsWeeklyField: 'Показатель по неделям (1–5 через запятую)',
    analyticsBestPostTitle: 'Лучший пост месяца',
    analyticsBestPostEmpty: 'Пока не указан — нажмите «Внести цифры»',
    analyticsNotesTitle: 'Заметки и выводы',
    analyticsNotesEmpty: 'Добавьте наблюдения по контенту, форматам и времени публикаций.',
    analyticsMetricNameField: 'Название метрики',
    analyticsMetricUnitField: 'Единица измерения (необязательно)',
    analyticsMetricKindField: 'Формат числа',
    analyticsMetricKindNumber: 'Целое число',
    analyticsMetricKindDecimal: 'Дробное (напр. 5.2)',

    /* Заметки и план работы */
    notesTabBtn: '📝 Заметки и план',
    notesTitle: 'Ежедневный план и заметки',
    notesSub: 'Планируй работу по дням, пиши список задач, сразу выставляй приоритет и клиента',
    notesAddCardBtn: '+ Новая карточка',
    notesAddPrioBtn: '+ Пункт в план',
    notesFilterAll: 'Все',
    notesFilterGeneral: 'Общее',
    notesPrioTitle: 'План на день',
    notesPrioPlaceholder: 'Напиши список задач на этот день — каждая новая строка станет отдельным пунктом:\nНапример:\nСнять 2 Reels\nСогласовать посты на неделю\nОтправить счёт клиенту',
    notesPrioEmpty: 'На этот день список пока пуст — напиши задачи ниже или нажми «+ Пункт»',
    notesPrioAll: 'Все',
    notesPrioActive: 'Активные',
    notesPrioDone: 'Готово',
    notesPrioModalNew: 'Новый пункт плана',
    notesPrioModalEdit: 'Редактировать пункт',
    notesPrioFieldText: 'Что нужно сделать',
    notesPrioFieldClient: 'Клиент (необязательно)',
    notesPrioFieldDue: 'Дата',
    notesDayModeDay: 'По дням',
    notesDayModeAll: 'Все дни',
    notesTodayBtn: 'Сегодня',
    notesOrderManual: 'Мой порядок',
    notesOrderPriority: 'По приоритету',
    notesAddListBtn: 'Добавить список в план',
    notesAddRowBtn: '+ Пустой пункт',
    notesDailyNoteTitle: 'Заметка на этот день',
    notesDailyNotePlaceholder: 'Главный фокус дня, мысли, итоги, напоминания...',
    notesPadTitle: 'Общий блокнот',
    notesPadHint: 'сохраняется автоматически',
    notesPadPlaceholder: 'Постоянные заметки, которые всегда под рукой независимо от дня...',
    notesCardsTitle: 'Карточки заметок',
    notesCardsEmpty: 'Заметок пока нет — нажмите «+ Новая карточка»',
    notesCardModalNew: 'Новая заметка',
    notesCardModalEdit: 'Редактировать заметку',
    notesCardFieldTitle: 'Заголовок',
    notesCardFieldTag: 'Метка / категория (необязательно)',
    notesCardFieldClient: 'Клиент (необязательно)',
    notesCardFieldBody: 'Текст заметки',
    notesCardFieldPin: 'Закрепить сверху'
  };

  var DEFAULT_THEME = {
    bg: '#FAF7F2',
    bgSoft: '#F3ECE5',
    surface: '#FFFFFF',
    surfaceTint: '#FBF9F6',
    border: '#EAE1D8',
    text: '#342A24',
    textMuted: '#7C6E65',
    primary: '#382E28',
    primaryText: '#FFFDF9',
    rose: '#C87B87',
    olive: '#8E9864',
    ochre: '#C79A6B',
    danger: '#C25E5E',
    chartCur: '#C87B87',
    chartPrev: '#8E9864'
  };

  var THEME_FIELDS = [
    { key: 'bg', label: 'Фон страницы' },
    { key: 'bgSoft', label: 'Фон панелей и меню' },
    { key: 'surface', label: 'Фон карточек' },
    { key: 'surfaceTint', label: 'Фон полей и блоков' },
    { key: 'border', label: 'Границы и линии' },
    { key: 'text', label: 'Основной текст' },
    { key: 'textMuted', label: 'Вторичный текст' },
    { key: 'primary', label: 'Главные кнопки' },
    { key: 'primaryText', label: 'Текст на кнопках' },
    { key: 'rose', label: 'Акцент 1 (Reels / кнопки)' },
    { key: 'olive', label: 'Акцент 2 (Посты / рост)' },
    { key: 'ochre', label: 'Акцент 3 (Ожидание)' },
    { key: 'danger', label: 'Удаление / просрочка' },
    { key: 'chartCur', label: 'График: текущий мес.' },
    { key: 'chartPrev', label: 'График: прошлый мес.' }
  ];

  var THEME_PRESETS = [
    {
      id: 'cream-rose',
      name: 'Крем и роза',
      theme: DEFAULT_THEME
    },
    {
      id: 'matcha',
      name: 'Матча и сливки',
      theme: {
        bg: '#F6F8F2', bgSoft: '#EBF0E2', surface: '#FFFFFF', surfaceTint: '#F9FBF6',
        border: '#DCE3D0', text: '#263022', textMuted: '#65735D',
        primary: '#36472E', primaryText: '#FAFCF7',
        rose: '#7B9B6B', olive: '#5A7D4C', ochre: '#C49A5E', danger: '#C45C5C',
        chartCur: '#7B9B6B', chartPrev: '#B5C49E'
      }
    },
    {
      id: 'lavender',
      name: 'Пыльная лаванда',
      theme: {
        bg: '#F8F6FA', bgSoft: '#EFEAF4', surface: '#FFFFFF', surfaceTint: '#FBF9FD',
        border: '#E2D9EB', text: '#2F2738', textMuted: '#726680',
        primary: '#463759', primaryText: '#FCF9FF',
        rose: '#9E7BB5', olive: '#7A9687', ochre: '#C79B74', danger: '#C85E70',
        chartCur: '#9E7BB5', chartPrev: '#7A9687'
      }
    },
    {
      id: 'cappuccino',
      name: 'Капучино',
      theme: {
        bg: '#F7F2EC', bgSoft: '#ECE3D8', surface: '#FFFDFB', surfaceTint: '#FAF5EE',
        border: '#DFD2C3', text: '#352820', textMuted: '#7D6A5B',
        primary: '#4E392C', primaryText: '#FFFBF6',
        rose: '#B87B5A', olive: '#7D8B64', ochre: '#C9965B', danger: '#B85454',
        chartCur: '#B87B5A', chartPrev: '#7D8B64'
      }
    },
    {
      id: 'peach',
      name: 'Нежный персик',
      theme: {
        bg: '#FDF7F4', bgSoft: '#F8EAE3', surface: '#FFFFFF', surfaceTint: '#FFF9F6',
        border: '#EEDAD0', text: '#3B2924', textMuted: '#866C63',
        primary: '#593730', primaryText: '#FFFBF9',
        rose: '#D98574', olive: '#8A9A6B', ochre: '#D6A15C', danger: '#C95959',
        chartCur: '#D98574', chartPrev: '#8A9A6B'
      }
    },
    {
      id: 'espresso-dark',
      name: 'Тёмный эспрессо',
      theme: {
        bg: '#1C1816', bgSoft: '#26211E', surface: '#2D2724', surfaceTint: '#241F1C',
        border: '#3F3631', text: '#F4ECE4', textMuted: '#B3A498',
        primary: '#D48C97', primaryText: '#1E1614',
        rose: '#D48C97', olive: '#A2B078', ochre: '#D6AA7A', danger: '#E07575',
        chartCur: '#D48C97', chartPrev: '#A2B078'
      }
    }
  ];

  var DEFAULT_LISTS = {
    statuses: [
      { id: 'idea', label: 'Идея', color: '#8C7E75', isReady: false },
      { id: 'progress', label: 'В работе', color: '#C79A6B', isReady: false },
      { id: 'ready', label: 'Готово', color: '#C87B87', isReady: true },
      { id: 'published', label: 'Опубликовано', color: '#8E9864', isReady: true }
    ],
    postFormats: [
      { id: 'carousel', label: 'Карусель', color: '#C87B87' },
      { id: 'photo', label: 'Фото-пост', color: '#8E9864' },
      { id: 'article', label: 'Статья / Лонгрид', color: '#7B8FA1' },
      { id: 'collage', label: 'Коллаж', color: '#C79A6B' }
    ],
    telegramTypes: [
      { id: 'value', label: 'Польза', color: '#8E9864' },
      { id: 'sales', label: 'Продающий', color: '#C87B87' },
      { id: 'personal', label: 'Личный / кружок', color: '#9B7EA8' },
      { id: 'audio', label: 'Подкаст / голосовое', color: '#7B8FA1' },
      { id: 'poll', label: 'Опрос / вовлечение', color: '#C79A6B' },
      { id: 'announce', label: 'Анонс', color: '#A75E6A' }
    ],
    taskPriorities: [
      { id: 'high', label: 'Высокий', color: '#C25E5E' },
      { id: 'med', label: 'Средний', color: '#C79A6B' },
      { id: 'low', label: 'Низкий', color: '#8E9864' }
    ],
    paymentStatuses: [
      { id: 'paid', label: 'Оплачено', color: '#546233', role: 'paid' },
      { id: 'waiting', label: 'Ждёт оплаты', color: '#C79A6B', role: 'waiting' },
      { id: 'overdue', label: 'Просрочено', color: '#C25E5E', role: 'overdue' }
    ],
    analyticsMetrics: [
      { id: 'followers', label: 'Подписчики (начало → конец)', unit: '', kind: 'followers', color: '#C87B87' },
      { id: 'reach', label: 'Охват за месяц', unit: '', kind: 'number', color: '#8E9864' },
      { id: 'er', label: 'Вовлечённость (ER)', unit: '%', kind: 'decimal', color: '#C79A6B' },
      { id: 'saves', label: 'Сохранения', unit: '', kind: 'number', color: '#7B8FA1' },
      { id: 'shares', label: 'Репосты', unit: '', kind: 'number', color: '#9B7EA8' }
    ]
  };

  var LABEL_GROUPS = [
    { id: 'general', title: 'Шапка, кнопки и общие подписи', keys: ['appTitle', 'appSubtitle', 'weekPrefix', 'weekShort', 'allWeeks', 'allMonths', 'sortLabel', 'sortDateAsc', 'sortDateDesc', 'sortMonthAsc', 'sortMonthDesc', 'sortManual', 'monthOpenBtn', 'monthEmpty', 'pcsSuffix', 'btnTheme', 'btnSettings', 'fieldItemColor', 'fieldCoverColor', 'carouselColorBtn', 'btnSave', 'btnCancel', 'btnAdd', 'btnEdit', 'btnEditShort', 'btnDelete', 'btnConfirmDelete', 'confirmDeleteTitle', 'confirmDeleteText', 'modalDefaultTitle', 'emptyNoDesc', 'clientAddBtn', 'clientModalTitle', 'clientModalNew', 'clientFieldName', 'clientFieldNiche', 'clientFieldColor', 'clientFieldCurrency'] },
    { id: 'nav', title: 'Названия разделов', keys: ['nav_home', 'nav_visual', 'nav_posts', 'nav_stories', 'nav_tasks', 'nav_threads', 'nav_telegram', 'nav_payments', 'nav_analytics', 'nav_settings'] },
    { id: 'home', title: 'Главная (сводка)', keys: ['homeTitle', 'homeWeeksUnit', 'homeQuickBtn', 'homeKpiPosts', 'homeKpiReels', 'homeKpiStories', 'homeKpiMetaReady', 'homeKpiPayments', 'homeKpiPaidPrefix', 'homeTasksTitle', 'homeTasksAllBtn', 'homeTasksEmpty', 'homePaymentsTitle', 'homePaymentsAllBtn', 'homePaymentsEmpty', 'homeWeeksTitle', 'homeWeeksHint', 'homePostsShort', 'homeReelsShort', 'homeDuePrefix', 'homePayDuePrefix', 'homeOverdueTag'] },
    { id: 'visual', title: 'Визуал', keys: ['visualTitle', 'visualSub', 'visualScaleLabel', 'visualUploadBtn', 'visualAddIdeaBtn', 'visualDropzone', 'visualFeedEmpty', 'visualIdeasTitle', 'visualIdeasAddBtn', 'visualIdeasHint', 'visualIdeasEmpty', 'visualIdeaModalTitle', 'visualIdeaFieldTitle', 'visualIdeaFieldCover', 'visualIdeaSubmit'] },
    { id: 'posts', title: 'Посты, Reels и карусель', keys: ['postsTitle', 'postsSub', 'postsAddBtn', 'postsFilterAll', 'postsFilterPosts', 'postsFilterReels', 'postsTypePost', 'postsTypeReel', 'postsEmptyWeek', 'postsSlidesBtn', 'postsModalNew', 'postsModalEdit', 'postsFieldDate', 'postsFieldFormat', 'postsFieldTopic', 'postsFieldStatus', 'postsFieldCover', 'postsFieldText', 'postsSubmitNew', 'carouselTitle', 'carouselPreviewBtn', 'carouselAddPhotoBtn', 'carouselAddEmptyBtn', 'carouselCoverBadge', 'carouselPhotoBtn', 'carouselCoverBtn', 'carouselSlideTitlePh', 'carouselSlideBodyPh', 'carouselPreviewTitle', 'carouselPrevBtn', 'carouselNextBtn', 'carouselBackBtn'] },
    { id: 'reels', title: 'Поля Reels', keys: ['reelsAddBtn', 'reelsEmpty', 'reelsModalNew', 'reelsModalEdit', 'reelsFieldDate', 'reelsFieldStatus', 'reelsFieldIdea', 'reelsFieldHook', 'reelsFieldScript', 'reelsFieldSound', 'reelsFieldCover', 'reelsSubmitNew'] },
    { id: 'stories', title: 'Сторис', keys: ['storiesTitle', 'storiesSub', 'storiesAddBtn', 'storiesFreeDay', 'storiesModalNew', 'storiesModalEdit', 'storiesFieldDate', 'storiesFieldStatus', 'storiesFieldSeries', 'storiesDayMon', 'storiesDayTue', 'storiesDayWed', 'storiesDayThu', 'storiesDayFri', 'storiesDaySat', 'storiesDaySun'] },
    { id: 'tasks', title: 'Задачи', keys: ['tasksTitle', 'tasksSub', 'tasksAddBtn', 'tasksFilterAll', 'tasksFilterActive', 'tasksFilterOverdue', 'tasksFilterDone', 'tasksDuePrefix', 'tasksEmpty', 'tasksModalNew', 'tasksModalEdit', 'tasksFieldTitle', 'tasksFieldDue', 'tasksFieldPriority'] },
    { id: 'threads', title: 'Threads', keys: ['threadsTitle', 'threadsSub', 'threadsAddBtn', 'threadsEmpty', 'threadsCharsUnit', 'threadsModalNew', 'threadsModalEdit', 'threadsFieldDate', 'threadsFieldStatus', 'threadsFieldText'] },
    { id: 'telegram', title: 'Telegram', keys: ['telegramTitle', 'telegramSub', 'telegramAddBtn', 'telegramEmpty', 'telegramColDate', 'telegramColPost', 'telegramColType', 'telegramColStatus', 'telegramModalNew', 'telegramModalEdit', 'telegramFieldDate', 'telegramFieldType', 'telegramFieldTitle', 'telegramFieldStatus'] },
    { id: 'payments', title: 'Оплаты', keys: ['paymentsTitle', 'paymentsSub', 'paymentsAddBtn', 'paymentsKpiTotal', 'paymentsKpiTotalMeta', 'paymentsKpiPaid', 'paymentsKpiPaidMeta', 'paymentsKpiRemain', 'paymentsKpiRemainMeta', 'paymentsColService', 'paymentsColAmount', 'paymentsColInvoice', 'paymentsColDue', 'paymentsColStatus', 'paymentsEmpty', 'paymentsModalNew', 'paymentsModalEdit', 'paymentsFieldService', 'paymentsFieldAmount', 'paymentsFieldStatus', 'paymentsFieldInvoice', 'paymentsFieldDue'] },
    { id: 'analytics', title: 'Аналитика', keys: ['analyticsTitle', 'analyticsSub', 'analyticsEditBtn', 'analyticsAddMetricBtn', 'analyticsModalTitle', 'analyticsSubmit', 'analyticsNoPrev', 'analyticsVsPrev', 'analyticsFollowersStart', 'analyticsFollowersEnd', 'analyticsStartPrefix', 'analyticsGrowthPrefix', 'analyticsChartTitle', 'analyticsChartCur', 'analyticsChartPrev', 'analyticsWeeklyField', 'analyticsBestPostTitle', 'analyticsBestPostEmpty', 'analyticsNotesTitle', 'analyticsNotesEmpty', 'analyticsMetricNameField', 'analyticsMetricUnitField', 'analyticsMetricKindField', 'analyticsMetricKindNumber', 'analyticsMetricKindDecimal'] },
    { id: 'notes', title: 'Ежедневный план и заметки', keys: ['notesTabBtn', 'notesTitle', 'notesSub', 'notesAddCardBtn', 'notesAddPrioBtn', 'notesFilterAll', 'notesFilterGeneral', 'notesDayModeDay', 'notesDayModeAll', 'notesTodayBtn', 'notesOrderManual', 'notesOrderPriority', 'notesAddListBtn', 'notesAddRowBtn', 'notesPrioTitle', 'notesPrioPlaceholder', 'notesPrioEmpty', 'notesPrioAll', 'notesPrioActive', 'notesPrioDone', 'notesPrioModalNew', 'notesPrioModalEdit', 'notesPrioFieldText', 'notesPrioFieldClient', 'notesPrioFieldDue', 'notesDailyNoteTitle', 'notesDailyNotePlaceholder', 'notesPadTitle', 'notesPadHint', 'notesPadPlaceholder', 'notesCardsTitle', 'notesCardsEmpty', 'notesCardModalNew', 'notesCardModalEdit', 'notesCardFieldTitle', 'notesCardFieldTag', 'notesCardFieldClient', 'notesCardFieldBody', 'notesCardFieldPin'] }
  ];

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function createEmptyNotes() {
    return {
      scratchpad: '',
      scratchpadColor: '',
      dailyNotes: {},
      priorities: [],
      cards: []
    };
  }

  function createEmptyMonth() {
    return {
      posts: [], reels: [], stories: [], tasks: [],
      threads: [], telegram: [], payments: [], visualIdeas: [],
      analytics: {
        followersStart: 0, followersEnd: 0, reach: 0, er: 0,
        saves: 0, shares: 0, values: {}, bestPost: '', notes: '',
        weeklyReach: [0, 0, 0, 0, 0]
      }
    };
  }

  function defaultClientsEmpty() {
    return [
      { id: 'c1', name: 'Клиент 1', niche: '', accent: '#C87B87', accentSoft: '#F5DCE0', currency: '', months: {} },
      { id: 'c2', name: 'Клиент 2', niche: '', accent: '#8E9864', accentSoft: '#E9EDDB', currency: '', months: {} },
      { id: 'c3', name: 'Клиент 3', niche: '', accent: '#C79A6B', accentSoft: '#F4E8D8', currency: '', months: {} }
    ];
  }

  function createEmptyState(keepLabels, keepLists, keepCurrency, keepTheme) {
    var now = new Date();
    return {
      schemaVersion: 2,
      activeClientId: 'c1',
      activeSection: 'home',
      year: now.getFullYear(),
      month: now.getMonth(),
      currency: typeof keepCurrency === 'string' ? keepCurrency : '',
      theme: keepTheme ? clone(keepTheme) : clone(DEFAULT_THEME),
      labels: keepLabels ? clone(keepLabels) : clone(DEFAULT_LABELS),
      lists: keepLists ? clone(keepLists) : clone(DEFAULT_LISTS),
      notes: createEmptyNotes(),
      clients: defaultClientsEmpty()
    };
  }

  function makeExampleMonth(mk, seed) {
    var s = seed || 1;
    return {
      posts: [
        {
          id: 'p_' + s + '_1', date: mk + '-04', topic: '[Пример] Тема поста 1',
          format: 'carousel', status: 'published', cover: G[0],
          text: 'Пример описания поста. Замените на свой текст или удалите запись.',
          slides: [
            { id: 'sl_' + s + '_1', title: 'Заголовок слайда 1 (пример)', body: 'Основная мысль первого кадра', bg: G[0], isCover: true },
            { id: 'sl_' + s + '_2', title: 'Слайд 2 (пример)', body: 'Детали, тезисы или шаги по теме поста', bg: G[1], isCover: false },
            { id: 'sl_' + s + '_3', title: 'Слайд 3 (пример)', body: 'Вывод и призыв к действию', bg: G[2], isCover: false }
          ]
        },
        {
          id: 'p_' + s + '_2', date: mk + '-11', topic: '[Пример] Тема поста 2',
          format: 'photo', status: 'ready', cover: G[3],
          text: 'Пример поста с одним кадром.',
          slides: [
            { id: 'sl_' + s + '_4', title: 'Обложка (пример)', body: 'Краткая подпись к кадру', bg: G[3], isCover: true }
          ]
        },
        {
          id: 'p_' + s + '_3', date: mk + '-18', topic: '[Пример] Идея поста 3',
          format: 'carousel', status: 'idea', cover: G[4],
          text: 'Черновик поста-примера.',
          slides: [
            { id: 'sl_' + s + '_5', title: 'Черновик (пример)', body: 'Текст кадра', bg: G[4], isCover: true }
          ]
        }
      ],
      visualIdeas: [
        { id: 'vi_' + s + '_1', title: '[Пример] Идея обложки 1', cover: G[5] },
        { id: 'vi_' + s + '_2', title: '[Пример] Идея обложки 2', cover: G[6] }
      ],
      reels: [
        {
          id: 'r_' + s + '_1', date: mk + '-06', idea: '[Пример] Идея ролика 1',
          hook: 'Пример цепляющей фразы для первых секунд',
          script: 'Сцена 1 → Сцена 2 → Финал и призыв.',
          sound: 'Пример звука / трека', status: 'ready', cover: G[2]
        },
        {
          id: 'r_' + s + '_2', date: mk + '-15', idea: '[Пример] Идея ролика 2',
          hook: 'Пример хука для второго ролика',
          script: 'Краткая раскадровка (пример).',
          sound: 'Оригинальный звук', status: 'idea', cover: G[1]
        }
      ],
      stories: [
        { id: 'st_' + s + '_1', date: mk + '-05', series: '[Пример] Серия сторис: анонс и опрос', status: 'ready' },
        { id: 'st_' + s + '_2', date: mk + '-12', series: '[Пример] Серия сторис: ответы на вопросы', status: 'idea' }
      ],
      tasks: [
        { id: 't_' + s + '_1', title: '[Пример] Согласовать контент-план', due: mk + '-08', priority: 'high', done: false },
        { id: 't_' + s + '_2', title: '[Пример] Подготовить материалы к съёмке', due: mk + '-14', priority: 'med', done: false },
        { id: 't_' + s + '_3', title: '[Пример] Проверить статистику за прошлый период', due: mk + '-05', priority: 'low', done: true }
      ],
      threads: [
        { id: 'th_' + s + '_1', date: mk + '-07', text: '[Пример] Короткая заметка или вопрос для обсуждения в ленте.', status: 'ready' }
      ],
      telegram: [
        { id: 'tg_' + s + '_1', date: mk + '-09', title: '[Пример] Полезный пост или анонс для канала', type: 'value', status: 'ready' }
      ],
      payments: [
        { id: 'pay_' + s + '_1', service: '[Пример] Услуга 1 (месяц)', amount: 1000, invoiceDate: mk + '-01', dueDate: mk + '-05', status: 'paid' },
        { id: 'pay_' + s + '_2', service: '[Пример] Услуга 2 (доп. работы)', amount: 500, invoiceDate: mk + '-05', dueDate: mk + '-15', status: 'waiting' }
      ],
      analytics: {
        followersStart: 1000 * s, followersEnd: 1000 * s + 120,
        reach: 15000 * s, er: 5.2, saves: 320 * s, shares: 110 * s,
        values: { reach: 15000 * s, er: 5.2, saves: 320 * s, shares: 110 * s },
        bestPost: '[Пример] Лучший пост месяца',
        notes: 'Пример заметки с выводами по статистике.',
        weeklyReach: [3200 * s, 4100 * s, 3800 * s, 2600 * s, 1300 * s]
      }
    };
  }

  function makePrevExampleMonth(mk, seed) {
    var s = seed || 1;
    var m = createEmptyMonth();
    m.posts = [
      {
        id: 'p_prev_' + s + '_1', date: mk + '-14', topic: '[Пример] Пост прошлого месяца',
        format: 'carousel', status: 'published', cover: G[5],
        text: 'Пример поста из прошлого месяца для сортировки по месяцам.',
        slides: [
          { id: 'sl_prev_' + s + '_1', title: 'Обложка (пример)', body: 'Слайд прошлого месяца', bg: G[5], isCover: true }
        ]
      }
    ];
    m.reels = [
      {
        id: 'r_prev_' + s + '_1', date: mk + '-21', idea: '[Пример] Reels прошлого месяца',
        hook: 'Пример хука из прошлого месяца',
        script: 'Краткий сценарий (пример).',
        sound: 'Оригинальный звук', status: 'published', cover: G[6]
      }
    ];
    m.stories = [
      { id: 'st_prev_' + s + '_1', date: mk + '-18', series: '[Пример] Серия сторис прошлого месяца', status: 'published' }
    ];
    m.tasks = [
      { id: 't_prev_' + s + '_1', title: '[Пример] Итоги прошлого месяца', due: mk + '-28', priority: 'low', done: true }
    ];
    m.threads = [
      { id: 'th_prev_' + s + '_1', date: mk + '-19', text: '[Пример] Заметка в Threads из прошлого месяца.', status: 'published' }
    ];
    m.telegram = [
      { id: 'tg_prev_' + s + '_1', date: mk + '-22', title: '[Пример] Пост в Telegram прошлого месяца', type: 'value', status: 'published' }
    ];
    m.payments = [
      { id: 'pay_prev_' + s + '_1', service: '[Пример] Услуга (прошлый месяц)', amount: 1000, invoiceDate: mk + '-01', dueDate: mk + '-05', status: 'paid' }
    ];
    m.analytics = {
      followersStart: 1000 * s - 90, followersEnd: 1000 * s,
      reach: 12500 * s, er: 4.8, saves: 260 * s, shares: 90 * s,
      values: { reach: 12500 * s, er: 4.8, saves: 260 * s, shares: 90 * s },
      bestPost: '[Пример] Лучший пост прошлого месяца',
      notes: 'Пример данных прошлого месяца для сравнения.',
      weeklyReach: [2700 * s, 3400 * s, 3100 * s, 2200 * s, 1100 * s]
    };
    return m;
  }

  window.SMM_DEFAULTS = {
    GRADIENTS: G,
    THEME: DEFAULT_THEME,
    THEME_FIELDS: THEME_FIELDS,
    THEME_PRESETS: THEME_PRESETS,
    LABELS: DEFAULT_LABELS,
    LISTS: DEFAULT_LISTS,
    LABEL_GROUPS: LABEL_GROUPS,
    createEmptyNotes: createEmptyNotes,
    createEmptyMonth: createEmptyMonth,
    createEmptyState: createEmptyState
  };

  window.SMM_DEMO = function (keepLabels, keepLists, keepCurrency, keepTheme) {
    var st = createEmptyState(keepLabels, keepLists, keepCurrency, keepTheme);
    var mk = st.year + '-' + String(st.month + 1).padStart(2, '0');
    var prev = new Date(st.year, st.month - 1, 1);
    var pmk = prev.getFullYear() + '-' + String(prev.getMonth() + 1).padStart(2, '0');
    st.clients[0].months[mk] = makeExampleMonth(mk, 1);
    st.clients[0].months[pmk] = makePrevExampleMonth(pmk, 1);
    st.clients[1].months[mk] = makeExampleMonth(mk, 2);
    st.clients[1].months[pmk] = makePrevExampleMonth(pmk, 2);
    st.clients[2].months[mk] = makeExampleMonth(mk, 3);
    st.clients[2].months[pmk] = makePrevExampleMonth(pmk, 3);
    var nowD = new Date();
    var fmtDay = function (d) {
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    };
    var todayKey = fmtDay(nowD);
    var tmrwD = new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate() + 1);
    var tmrwKey = fmtDay(tmrwD);
    var demoDailyNotes = {};
    demoDailyNotes[todayKey] = {
      text: '[Пример] Главный фокус на сегодня — закрыть срочные согласования до вечера.',
      color: ''
    };
    st.notes = {
      scratchpad: '[Пример] Постоянный блокнот:\n• Идеи по развитию и рабочим процессам\n• Важные ссылки и напоминания',
      scratchpadColor: '',
      dailyNotes: demoDailyNotes,
      priorities: [
        { id: 'np_1', date: todayKey, time: '10:00', text: '[Пример] Согласовать посты и Reels на неделю', priority: 'high', clientId: 'c1', due: todayKey, done: false, color: '' },
        { id: 'np_2', date: todayKey, time: '13:00', text: '[Пример] Подготовить идеи и референсы для съёмки', priority: 'med', clientId: 'c2', due: todayKey, done: false, color: '' },
        { id: 'np_3', date: todayKey, time: '', text: '[Пример] Проверить статистику и оплаты', priority: 'low', clientId: '', due: todayKey, done: false, color: '' },
        { id: 'np_4', date: tmrwKey, time: '11:00', text: '[Пример] Собрать карусель и тексты для публикаций', priority: 'med', clientId: 'c3', due: tmrwKey, done: false, color: '' }
      ],
      cards: [
        { id: 'nc_1', title: '[Пример] План на неделю', tag: 'Фокус', clientId: '', pinned: true, color: '#C87B87', body: 'Пн–Вт: тексты и сценарии Reels\nСр: визуал и обложки\nЧт–Пт: сторис, Telegram и согласования' },
        { id: 'nc_2', title: '[Пример] Идеи и заметки по Клиенту 1', tag: 'Идеи', clientId: 'c1', pinned: false, color: '#8E9864', body: 'Сюда удобно записывать договорённости, ссылки, пожелания клиента и быстрые мысли.' }
      ]
    };
    return st;
  };
})();

