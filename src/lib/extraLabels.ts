import type {
  CharacterCategory,
  CharacterMood,
  NarrativeStyle,
  SupportedLanguage,
} from '../types/novera';

export interface VibeReaction {
  id: string;
  label: string;
  prompt: string;
}

export interface ExtraLabels {
  narrativeStyleLabel: string;
  styleStory: string;
  styleBalanced: string;
  styleCasual: string;
  insertAction: string;
  insertDialogue: string;
  continueStory: string;
  regenerateReply: string;
  readingSizeLabel: string;
  searchCharactersPlaceholder: string;
  categoryAll: string;
  categoryCalm: string;
  categoryCold: string;
  categoryFiery: string;
  categoryChaotic: string;
  categoryTeasing: string;
  categoryCustom: string;
  roleplayHint: string;
  noCharactersMatch: string;
  continuePromptText: string;
  moodPrefix: string;
  vibeReactions: VibeReaction[];
}

export const MOOD_LABELS: Record<CharacterMood, Record<SupportedLanguage, string>> = {
  calm: { ar: 'هادئ', en: 'Calm', fr: 'Calme', es: 'Calmado', ko: '차분함', ja: '落ち着き', zh: '平静' },
  cold: { ar: 'بارد', en: 'Cold', fr: 'Froid', es: 'Frío', ko: '차가움', ja: 'クール', zh: '冷淡' },
  annoyed: { ar: 'منفعل', en: 'Annoyed', fr: 'Agacé', es: 'Molesto', ko: '짜증남', ja: 'イライラ', zh: '烦躁' },
  chaotic: { ar: 'مجنون ومتحمس', en: 'Chaotic', fr: 'Déchaîné', es: 'Caótico', ko: '폭주 중', ja: 'ハイテンション', zh: '疯狂兴奋' },
  amused: { ar: 'ساخر / مبسوط', en: 'Amused', fr: 'Amusé', es: 'Divertido', ko: '재밌어함', ja: '面白がっている', zh: '觉得有趣' },
  soft: { ar: 'لطيف / متأثر', en: 'Soft', fr: 'Touché', es: 'Tierno', ko: '다정함', ja: '優しい', zh: '心软' },
  intrigued: { ar: 'فضولي', en: 'Intrigued', fr: 'Intrigué', es: 'Intrigado', ko: '흥미로움', ja: '興味津々', zh: '感兴趣' },
};

export const EXTRA_LABELS: Record<SupportedLanguage, ExtraLabels> = {
  ar: {
    narrativeStyleLabel: 'أسلوب الحوار',
    styleStory: 'تمثيلي وأدبي',
    styleBalanced: 'متوازن',
    styleCasual: 'مباشر وسلس',
    insertAction: 'حركة *...*',
    insertDialogue: 'حوار "..."',
    continueStory: 'أكمل',
    regenerateReply: 'ردّ آخر',
    readingSizeLabel: 'حجم الخط',
    searchCharactersPlaceholder: 'ابحث عن شخصية: بارد، غامض، عاطفي…',
    categoryAll: 'الكل',
    categoryCalm: 'هادئ',
    categoryCold: 'بارد',
    categoryFiery: 'مندفع',
    categoryChaotic: 'جريء',
    categoryTeasing: 'مشاكس',
    categoryCustom: 'مخصّصة',
    roleplayHint: 'اكتب بالعربية الفصحى أو أي لغة — *حركات* أو حوار مباشر',
    noCharactersMatch: 'لم نجد شخصية تطابق هذا البحث.',
    continuePromptText: '*أصمتُ لحظةً وأنتظرُ أن يتابع حديثه* "تفضّل، أكمل… ماذا حدث بعد ذلك؟"',
    moodPrefix: 'المزاج:',
    vibeReactions: [
      { id: 'tease', label: 'استفزاز لطيف', prompt: '*أبتسمُ بثقةٍ هادئة* "حقاً؟ أهذا كل ما لديك الآن؟"' },
      { id: 'laugh', label: 'ابتسامة دافئة', prompt: '*أضحكُ بخفّةٍ وأحدّق فيه* "لم أتوقّع أن تقول هذا بهذه الصراحة!"' },
      { id: 'ignore', label: 'تجاهلٌ متعمّد', prompt: '*أتجاهله تماماً وأتصفّح هاتفي بهدوء كأنني لم أسمعه*' },
      { id: 'surprise', label: 'بوحٌ مفاجئ', prompt: '*أقتربُ بابتسامةٍ غامضة وأهمس* "لديّ سرّ لن تصدّقه بسهولة."' },
    ],
  },
  en: {
    narrativeStyleLabel: 'Chat vibe',
    styleStory: 'Expressive RP',
    styleBalanced: 'Balanced',
    styleCasual: 'Raw casual',
    insertAction: 'Action *...*',
    insertDialogue: 'Line "..."',
    continueStory: 'Keep going',
    regenerateReply: 'Try another',
    readingSizeLabel: 'Text size',
    searchCharactersPlaceholder: 'Search vibe: cold, chaotic, fiery…',
    categoryAll: 'All',
    categoryCalm: 'Calm',
    categoryCold: 'Cold',
    categoryFiery: 'Fiery',
    categoryChaotic: 'Chaotic',
    categoryTeasing: 'Teasing',
    categoryCustom: 'Custom',
    roleplayHint: 'Keep it casual — *actions* or straight banter',
    noCharactersMatch: 'No characters match that vibe.',
    continuePromptText: '*Raises an eyebrow waiting* "Alright, go on—what happens next?"',
    moodPrefix: 'Mood:',
    vibeReactions: [
      { id: 'tease', label: 'Provoke', prompt: '*Smirks casually* "Seriously? That is the best you have got?"' },
      { id: 'laugh', label: 'Crack up', prompt: '*Bursts out laughing* "No way you just said that out loud."' },
      { id: 'ignore', label: 'Ignore', prompt: '*Completely ignores them and scrolls on phone casually*' },
      { id: 'surprise', label: 'Plot twist', prompt: '*Leans in with a grin* "Okay, do not freak out, but I have a secret."' },
    ],
  },
  fr: {
    narrativeStyleLabel: 'Ambiance du chat',
    styleStory: 'RP expressif',
    styleBalanced: 'Équilibré',
    styleCasual: 'Direct / cool',
    insertAction: 'Action *...*',
    insertDialogue: 'Réplique "..."',
    continueStory: 'Continue',
    regenerateReply: 'Autre réponse',
    readingSizeLabel: 'Taille du texte',
    searchCharactersPlaceholder: 'Chercher : froid, fou, nerveux…',
    categoryAll: 'Tous',
    categoryCalm: 'Calme',
    categoryCold: 'Froid',
    categoryFiery: 'Nerveux',
    categoryChaotic: 'Déchaîné',
    categoryTeasing: 'Taquin',
    categoryCustom: 'Créés',
    roleplayHint: 'Parle librement — *gestes* ou répliques spontanées',
    noCharactersMatch: 'Aucun personnage trouvé.',
    continuePromptText: '*Attends un instant* "Vas-y, continue… et ensuite ?"',
    moodPrefix: 'Humeur :',
    vibeReactions: [
      { id: 'tease', label: 'Provoquer', prompt: '*Sourit d’un air moqueur* "Sérieux ? C’est tout ce que t’as ?"' },
      { id: 'laugh', label: 'Rire', prompt: '*Éclate de rire* "J’arrive pas à croire que t’aies dit ça."' },
      { id: 'ignore', label: 'Ignorer', prompt: '*L’ignore totalement en regardant son téléphone*' },
      { id: 'surprise', label: 'Surprendre', prompt: '*Se penche avec un sourire* "J’ai un secret que tu vas jamais croire."' },
    ],
  },
  es: {
    narrativeStyleLabel: 'Estilo del chat',
    styleStory: 'RP expresivo',
    styleBalanced: 'Equilibrado',
    styleCasual: 'Natural',
    insertAction: 'Acción *...*',
    insertDialogue: 'Frase "..."',
    continueStory: 'Sigue',
    regenerateReply: 'Otra opción',
    readingSizeLabel: 'Tamaño',
    searchCharactersPlaceholder: 'Buscar: frío, loco, enojón…',
    categoryAll: 'Todos',
    categoryCalm: 'Calmado',
    categoryCold: 'Frío',
    categoryFiery: 'Nervioso',
    categoryChaotic: 'Loco',
    categoryTeasing: 'Bromista',
    categoryCustom: 'Propios',
    roleplayHint: 'Habla sin formalidades — *acciones* o bromas',
    noCharactersMatch: 'No hay personajes con esa búsqueda.',
    continuePromptText: '*Espera con curiosidad* "Dale, sigue… ¿y luego qué?"',
    moodPrefix: 'Ánimo:',
    vibeReactions: [
      { id: 'tease', label: 'Provocar', prompt: '*Sonríe con burla* "¿En serio? ¿Eso es todo?"' },
      { id: 'laugh', label: 'Reírse', prompt: '*Se ríe sin poder parar* "¡No puedo creer que hayas dicho eso!"' },
      { id: 'ignore', label: 'Ignorar', prompt: '*Lo ignora completamente mirando el móvil*' },
      { id: 'surprise', label: 'Sorprender', prompt: '*Se acerca sonriendo* "Tengo un secreto que no te vas a creer."' },
    ],
  },
  ko: {
    narrativeStyleLabel: '대화 분위기',
    styleStory: '리액션 RP',
    styleBalanced: '균형',
    styleCasual: '편한 말투',
    insertAction: '행동 *...*',
    insertDialogue: '대사 "..."',
    continueStory: '계속해',
    regenerateReply: '다른 답',
    readingSizeLabel: '글자 크기',
    searchCharactersPlaceholder: '성격 검색: 차가움, 까칠, 엉뚱…',
    categoryAll: '전체',
    categoryCalm: '차분',
    categoryCold: '차가움',
    categoryFiery: '까칠·다혈질',
    categoryChaotic: '엉뚱·광기',
    categoryTeasing: '장난꾸러기',
    categoryCustom: '커스텀',
    roleplayHint: '편하게 말해 보세요 — *행동*이랑 찐텐 대화',
    noCharactersMatch: '찾는 캐릭터가 없어요.',
    continuePromptText: '*가만히 바라보며 기다린다* "그래서? 그다음은 어땠는데?"',
    moodPrefix: '기분:',
    vibeReactions: [
      { id: 'tease', label: '도발', prompt: '*피식 웃으며* "진짜? 그게 다야?"' },
      { id: 'laugh', label: '빵 터짐', prompt: '*크게 웃으며* "아니 그걸 진짜 말한다고?"' },
      { id: 'ignore', label: '무시', prompt: '*대놓고 무시하며 휴대폰만 본다*' },
      { id: 'surprise', label: '비밀 투척', prompt: '*슬쩍 다가가 웃는다* "비밀 하나 알려줄까?"' },
    ],
  },
  ja: {
    narrativeStyleLabel: 'トークのノリ',
    styleStory: '表現つきRP',
    styleBalanced: 'バランス',
    styleCasual: 'ラフな会話',
    insertAction: '動き *...*',
    insertDialogue: 'セリフ "..."',
    continueStory: '続けて',
    regenerateReply: '別の返事',
    readingSizeLabel: '文字サイズ',
    searchCharactersPlaceholder: 'タイプ検索: クール、怒りっぽい、カオス…',
    categoryAll: 'すべて',
    categoryCalm: '穏やか',
    categoryCold: 'クール',
    categoryFiery: '短期・ツン',
    categoryChaotic: 'カオス',
    categoryTeasing: 'からかい',
    categoryCustom: 'カスタム',
    roleplayHint: '堅苦しさゼロ — *動き* や気軽なツッコミでOK',
    noCharactersMatch: '一致するキャラがいません。',
    continuePromptText: '*ちょっと面白そうに待つ* "で、その後どうなったの？"',
    moodPrefix: '気分:',
    vibeReactions: [
      { id: 'tease', label: '挑発', prompt: '*ニヤッとして* "え、本気で言ってる？それだけ？"' },
      { id: 'laugh', label: '爆笑', prompt: '*思わず吹き出す* "いや、それ今言うか普通！"' },
      { id: 'ignore', label: 'スルー', prompt: '*完全に無視してスマホをいじる*' },
      { id: 'surprise', label: '暴露', prompt: '*少し身を乗り出して笑う* "絶対信じない秘密があるんだ。"' },
    ],
  },
  zh: {
    narrativeStyleLabel: '聊天氛围',
    styleStory: '戏剧动作RP',
    styleBalanced: '适中',
    styleCasual: '轻松吐槽',
    insertAction: '动作 *...*',
    insertDialogue: '台词 "..."',
    continueStory: '继续',
    regenerateReply: '换一条',
    readingSizeLabel: '字号',
    searchCharactersPlaceholder: '搜索性格：高冷、暴躁、疯批…',
    categoryAll: '全部',
    categoryCalm: '温柔沉静',
    categoryCold: '高冷毒舌',
    categoryFiery: '暴躁傲娇',
    categoryChaotic: '疯批跳脱',
    categoryTeasing: '戏精爱逗',
    categoryCustom: '自定义',
    roleplayHint: '放松随便聊——*动作* 或日常互怼都行',
    noCharactersMatch: '没有找到符合条件的角色。',
    continuePromptText: '*挑眉等着看戏* "行啊，继续说说后来呢？"',
    moodPrefix: '情绪：',
    vibeReactions: [
      { id: 'tease', label: '挑衅一下', prompt: '*坏笑一下* "就这？我还以为你有多厉害呢。"' },
      { id: 'laugh', label: '笑喷', prompt: '*忍不住大笑* "不是吧，你真敢这么说啊！"' },
      { id: 'ignore', label: '假装没听见', prompt: '*故意完全无视对方，低头划手机*' },
      { id: 'surprise', label: '爆个料', prompt: '*神秘凑近一笑* "跟你说个你绝对不敢信的秘密。"' },
    ],
  },
};

export function getCategoryLabel(
  cat: 'all' | CharacterCategory,
  lang: SupportedLanguage
): string {
  const l = EXTRA_LABELS[lang];
  switch (cat) {
    case 'all':
      return l.categoryAll;
    case 'calm':
      return l.categoryCalm;
    case 'cold':
      return l.categoryCold;
    case 'fiery':
      return l.categoryFiery;
    case 'chaotic':
      return l.categoryChaotic;
    case 'teasing':
      return l.categoryTeasing;
    case 'custom':
      return l.categoryCustom;
  }
}

export function getNarrativeStyleLabel(style: NarrativeStyle, lang: SupportedLanguage): string {
  const l = EXTRA_LABELS[lang];
  if (style === 'story') return l.styleStory;
  if (style === 'balanced') return l.styleBalanced;
  return l.styleCasual;
}

export function getMoodLabel(mood: CharacterMood | undefined, lang: SupportedLanguage): string {
  if (!mood) return '';
  return MOOD_LABELS[mood]?.[lang] ?? '';
}

export const UNIVERSE_LABELS: Record<
  'all' | 'anime' | 'manhwa' | 'celebrity' | 'realistic',
  Record<SupportedLanguage, string>
> = {
  all: { ar: 'الكل', en: 'All worlds', fr: 'Tous', es: 'Todos', ko: '전체', ja: 'すべて', zh: '全部' },
  anime: { ar: 'أنمي', en: 'Anime', fr: 'Anime', es: 'Anime', ko: '애니', ja: 'アニメ', zh: '动漫' },
  manhwa: { ar: 'مانهوا', en: 'Manhwa', fr: 'Manhwa', es: 'Manhwa', ko: '만화', ja: '漫画', zh: '韩漫' },
  celebrity: { ar: 'شخصية مشهورة', en: 'Star / Idol', fr: 'Célébrité', es: 'Famoso / Idol', ko: '셀럽 · 아이돌', ja: 'スター', zh: '明星偶像' },
  realistic: { ar: 'واقعي / OC', en: 'Realistic / OC', fr: 'Réaliste', es: 'Realista', ko: '현실 · OC', ja: 'リアル', zh: '现实 / 原创' },
};

export const SCENARIO_UI_LABELS: Record<
  SupportedLanguage,
  {
    sceneBannerLabel: string;
    universeFieldLabel: string;
    photoFieldLabel: string;
    uploadPhotoButton: string;
    choosePresetLabel: string;
    scenarioFieldLabel: string;
    scenarioPlaceholder: string;
    firstMsgFieldLabel: string;
    firstMsgPlaceholder: string;
    photoRequiredHint: string;
    previewLabel: string;
  }
> = {
  ar: {
    sceneBannerLabel: 'الأجواء والأحداث',
    universeFieldLabel: 'العالم / النوع',
    photoFieldLabel: 'صورة الشخصية (مطلوبة)',
    uploadPhotoButton: 'ارفع صورة من جهازك',
    choosePresetLabel: 'أو اختر صورة جاهزة',
    scenarioFieldLabel: 'الأحداث والأجواء',
    scenarioPlaceholder: 'مثال: ليلةٌ مطيرة على سطح المبنى، أنتما متنافسان لكنّك أنقذته قبل دقائق…',
    firstMsgFieldLabel: 'الرسالة الافتتاحية',
    firstMsgPlaceholder: '*يتوقّف فجأةً وينظر إليك ببرود* "ما الذي جاء بك إلى هنا؟"',
    photoRequiredHint: 'اختر صورة جاهزة أو ارفع صورة من جهازك لإكمال البطاقة.',
    previewLabel: 'معاينة البطاقة',
  },
  en: {
    sceneBannerLabel: 'Scene & events',
    universeFieldLabel: 'World / genre',
    photoFieldLabel: 'Character image (required)',
    uploadPhotoButton: 'Upload from device',
    choosePresetLabel: 'Or pick a preset portrait',
    scenarioFieldLabel: 'Setting & opening events (classic Chai style)',
    scenarioPlaceholder: 'e.g. Rainy rooftop after midnight—you two are rivals trapped in the same storm…',
    firstMsgFieldLabel: 'First message',
    firstMsgPlaceholder: '*Stops dead and looks over* "Wait—why are you here?"',
    photoRequiredHint: 'Upload an image or pick a preset to complete the character card.',
    previewLabel: 'Card preview',
  },
  fr: {
    sceneBannerLabel: 'Scène et ambiance',
    universeFieldLabel: 'Univers / genre',
    photoFieldLabel: 'Image du personnage (requise)',
    uploadPhotoButton: 'Importer une image',
    choosePresetLabel: 'Ou choisir un visuel',
    scenarioFieldLabel: 'Décor et événements de départ',
    scenarioPlaceholder: 'ex. Toit sous la pluie à minuit, rivaux bloqués ensemble…',
    firstMsgFieldLabel: 'Premier message',
    firstMsgPlaceholder: '*S’arrête net* "Qu’est-ce que tu fais là ?"',
    photoRequiredHint: 'Importe une image ou choisis un visuel pour créer la carte.',
    previewLabel: 'Aperçu',
  },
  es: {
    sceneBannerLabel: 'Escena y ambiente',
    universeFieldLabel: 'Universo / género',
    photoFieldLabel: 'Imagen del personaje (obligatoria)',
    uploadPhotoButton: 'Subir desde dispositivo',
    choosePresetLabel: 'O elige una imagen',
    scenarioFieldLabel: 'Historia y escenario inicial',
    scenarioPlaceholder: 'ej. Azotea bajo la lluvia a medianoche, dos rivales frente a frente…',
    firstMsgFieldLabel: 'Primer mensaje',
    firstMsgPlaceholder: '*Se detiene en seco* "¿Qué haces tú aquí?"',
    photoRequiredHint: 'Sube una foto o elige un retrato para completar la tarjeta.',
    previewLabel: 'Vista previa',
  },
  ko: {
    sceneBannerLabel: '배경 및 상황',
    universeFieldLabel: '세계관 / 장르',
    photoFieldLabel: '캐릭터 이미지 (필수)',
    uploadPhotoButton: '기기에서 업로드',
    choosePresetLabel: '또는 기본 이미지 선택',
    scenarioFieldLabel: '분위기와 시작 사건 (클래식 Chai 스타일)',
    scenarioPlaceholder: '예: 비 오는 밤 옥상, 라이벌이던 둘이 우연히 단둘이 남았다…',
    firstMsgFieldLabel: '첫 메시지',
    firstMsgPlaceholder: '*걸음을 멈추고 차갑게 돌아본다* "여기엔 왜 왔어?"',
    photoRequiredHint: '이미지를 업로드하거나 선택해야 캐릭터를 만들 수 있어요.',
    previewLabel: '카드 미리보기',
  },
  ja: {
    sceneBannerLabel: '舞台とシチュエーション',
    universeFieldLabel: 'ジャンル・世界観',
    photoFieldLabel: 'キャラ画像（必須）',
    uploadPhotoButton: '画像をアップロード',
    choosePresetLabel: 'またはプリセットから選択',
    scenarioFieldLabel: '雰囲気・最初の出来事',
    scenarioPlaceholder: '例：雨の降る夜の屋上、ライバル同士が偶然ふたりきりに…',
    firstMsgFieldLabel: '最初のメッセージ',
    firstMsgPlaceholder: '*ピタッと止まって冷たく振り返る* "なんでお前がここにいるんだ？"',
    photoRequiredHint: '画像を選ぶかアップロードするとカードが完成します。',
    previewLabel: 'カードプレビュー',
  },
  zh: {
    sceneBannerLabel: '场景与剧情',
    universeFieldLabel: '世界观 / 分类',
    photoFieldLabel: '角色图片（必填）',
    uploadPhotoButton: '从设备上传图片',
    choosePresetLabel: '或选择预设头像',
    scenarioFieldLabel: '背景氛围与开场事件',
    scenarioPlaceholder: '例如：雨夜天台，原本势不两立的宿敌被迫困在一起……',
    firstMsgFieldLabel: '开场白',
    firstMsgPlaceholder: '*猛地停下脚步冷眼看过来* "你怎么会在这儿？"',
    photoRequiredHint: '请上传图片或选择一个预设形象以完成角色卡。',
    previewLabel: '卡片预览',
  },
};

export function getUniverseLabel(
  universe: 'all' | 'anime' | 'manhwa' | 'celebrity' | 'realistic',
  lang: SupportedLanguage
): string {
  return UNIVERSE_LABELS[universe]?.[lang] ?? universe;
}

export interface StudioUpgradeLabels {
  visibilityLabel: string;
  visibilityAll: string;
  visibilityPublic: string;
  visibilityPrivate: string;
  visibilityPublicDesc: string;
  visibilityPrivateDesc: string;
  editCharacterButton: string;
  editModalTitle: string;
  saveChangesButton: string;
  imageUrlPlaceholder: string;
  imageFocusLabel: string;
  autoMemoryButton: string;
  autoMemoryLoading: string;
  memoryActiveHint: string;
  pinToMemoryButton: string;
  pinnedToast: string;
  personaLabel: string;
  personaPlaceholder: string;
  backdropToggleLabel: string;
  clearSearchLabel: string;
}

export const STUDIO_UPGRADE_LABELS: Record<SupportedLanguage, StudioUpgradeLabels> = {
  ar: {
    visibilityLabel: 'الخصوصية (عامة أو خاصة)',
    visibilityAll: 'الكل',
    visibilityPublic: 'عامة',
    visibilityPrivate: 'خاصة',
    visibilityPublicDesc: 'تظهر ضمن الشخصيات العامة في القائمة.',
    visibilityPrivateDesc: 'تبقى خاصة بك فقط ومميّزة بقفل.',
    editCharacterButton: 'تعديل الصورة والسيناريو',
    editModalTitle: 'تعديل الشخصية',
    saveChangesButton: 'حفظ التعديلات',
    imageUrlPlaceholder: 'أو الصق رابط صورة مباشر (https://...)',
    imageFocusLabel: 'موضع الوجه في الصورة',
    autoMemoryButton: 'تلخيص وحفظ الذاكرة',
    autoMemoryLoading: 'جاري تلخيص الأحداث…',
    memoryActiveHint: 'الذاكرة النشطة تحتفظ بآخر {count} رسالة + الملاحظات المثبتة.',
    pinToMemoryButton: 'تثبيت في الذاكرة',
    pinnedToast: 'تم التثبيت',
    personaLabel: 'اسمك ودورك في القصة',
    personaPlaceholder: 'مثال: اسمي ريم، أنا زميلته في السكن ولا أخاف منه…',
    backdropToggleLabel: 'خلفية الدردشة بصورة الشخصية',
    clearSearchLabel: 'مسح البحث',
  },
  en: {
    visibilityLabel: 'Visibility (Public or Private)',
    visibilityAll: 'All',
    visibilityPublic: 'Public',
    visibilityPrivate: 'Private',
    visibilityPublicDesc: 'Shown inside the public discovery feed.',
    visibilityPrivateDesc: 'Kept private to you with a lock badge.',
    editCharacterButton: 'Edit photo & scenario',
    editModalTitle: 'Edit character',
    saveChangesButton: 'Save changes',
    imageUrlPlaceholder: 'Or paste a direct image URL (https://...)',
    imageFocusLabel: 'Portrait focus position',
    autoMemoryButton: 'Summarize & save memory',
    autoMemoryLoading: 'Summarizing story…',
    memoryActiveHint: 'Active memory keeps the last {count} messages plus pinned notes.',
    pinToMemoryButton: 'Pin to memory',
    pinnedToast: 'Pinned',
    personaLabel: 'Your name & role',
    personaPlaceholder: 'e.g. My name is Maya, rival detective who never backs down…',
    backdropToggleLabel: 'Portrait chat backdrop',
    clearSearchLabel: 'Clear search',
  },
  fr: {
    visibilityLabel: 'Visibilité (Publique ou Privée)',
    visibilityAll: 'Tous',
    visibilityPublic: 'Publique',
    visibilityPrivate: 'Privée',
    visibilityPublicDesc: 'Visible dans le fil public.',
    visibilityPrivateDesc: 'Privée et marquée d’un cadenas.',
    editCharacterButton: 'Modifier image & scénario',
    editModalTitle: 'Modifier le personnage',
    saveChangesButton: 'Enregistrer',
    imageUrlPlaceholder: 'Ou coller une URL d’image (https://...)',
    imageFocusLabel: 'Cadrage vertical du portrait',
    autoMemoryButton: 'Résumer la mémoire',
    autoMemoryLoading: 'Résumé en cours…',
    memoryActiveHint: 'Mémoire active : {count} derniers messages + notes épinglées.',
    pinToMemoryButton: 'Épingler en mémoire',
    pinnedToast: 'Épinglé',
    personaLabel: 'Votre nom & rôle',
    personaPlaceholder: 'ex. Je suis Lina, colocataire taquine…',
    backdropToggleLabel: 'Arrière-plan portrait',
    clearSearchLabel: 'Effacer',
  },
  es: {
    visibilityLabel: 'Visibilidad (Pública o Privada)',
    visibilityAll: 'Todos',
    visibilityPublic: 'Pública',
    visibilityPrivate: 'Privada',
    visibilityPublicDesc: 'Visible en el catálogo público.',
    visibilityPrivateDesc: 'Solo para ti, marcada con candado.',
    editCharacterButton: 'Editar foto y escenario',
    editModalTitle: 'Editar personaje',
    saveChangesButton: 'Guardar cambios',
    imageUrlPlaceholder: 'O pega un enlace directo (https://...)',
    imageFocusLabel: 'Encuadre vertical del rostro',
    autoMemoryButton: 'Resumir memoria',
    autoMemoryLoading: 'Resumiendo…',
    memoryActiveHint: 'Memoria activa: últimos {count} mensajes + notas.',
    pinToMemoryButton: 'Fijar en memoria',
    pinnedToast: 'Fijado',
    personaLabel: 'Tu nombre y rol',
    personaPlaceholder: 'ej. Me llamo Sofía, su rival en la universidad…',
    backdropToggleLabel: 'Fondo con retrato',
    clearSearchLabel: 'Limpiar',
  },
  ko: {
    visibilityLabel: '공개 여부 (공개 / 비공개)',
    visibilityAll: '전체',
    visibilityPublic: '공개',
    visibilityPrivate: '비공개',
    visibilityPublicDesc: '공개 목록에 표시됩니다.',
    visibilityPrivateDesc: '나만 보는 비공개 캐릭터입니다.',
    editCharacterButton: '이미지·시나리오 수정',
    editModalTitle: '캐릭터 수정',
    saveChangesButton: '변경 저장',
    imageUrlPlaceholder: '또는 이미지 URL 붙여넣기 (https://...)',
    imageFocusLabel: '이미지 얼굴 위치',
    autoMemoryButton: '기억 자동 요약',
    autoMemoryLoading: '요약 중…',
    memoryActiveHint: '활성 기억: 최근 {count}개 메시지 + 저장된 메모.',
    pinToMemoryButton: '기억에 고정',
    pinnedToast: '저장됨',
    personaLabel: '내 이름과 역할',
    personaPlaceholder: '예: 내 이름은 지우, 같은 집 룸메이트…',
    backdropToggleLabel: '초상화 배경 효과',
    clearSearchLabel: '지우기',
  },
  ja: {
    visibilityLabel: '公開設定（公開 / 非公開）',
    visibilityAll: 'すべて',
    visibilityPublic: '公開',
    visibilityPrivate: '非公開',
    visibilityPublicDesc: '公開一覧に表示されます。',
    visibilityPrivateDesc: '自分だけの非公開キャラです。',
    editCharacterButton: '画像と設定を編集',
    editModalTitle: 'キャラを編集',
    saveChangesButton: '変更を保存',
    imageUrlPlaceholder: 'または画像URLを貼り付け (https://...)',
    imageFocusLabel: '画像の顔の位置',
    autoMemoryButton: '記憶を自動要約',
    autoMemoryLoading: '要約中…',
    memoryActiveHint: 'アクティブ記憶：直近{count}件＋メモ。',
    pinToMemoryButton: '記憶に固定',
    pinnedToast: '固定しました',
    personaLabel: 'あなたの名前・役割',
    personaPlaceholder: '例：名前はミナ、同じアパートのルームメイト…',
    backdropToggleLabel: 'ポートレート背景',
    clearSearchLabel: 'クリア',
  },
  zh: {
    visibilityLabel: '可见范围（公开 / 私密）',
    visibilityAll: '全部',
    visibilityPublic: '公开',
    visibilityPrivate: '私密',
    visibilityPublicDesc: '显示在公开角色广场中。',
    visibilityPrivateDesc: '仅自己可见并带有私密标记。',
    editCharacterButton: '编辑头像与剧情',
    editModalTitle: '编辑角色',
    saveChangesButton: '保存修改',
    imageUrlPlaceholder: '或粘贴图片直链 (https://...)',
    imageFocusLabel: '图片人物焦距位置',
    autoMemoryButton: '自动总结记忆',
    autoMemoryLoading: '总结中…',
    memoryActiveHint: '当前记忆保留最近 {count} 条对话 + 固定笔记。',
    pinToMemoryButton: '加入记忆',
    pinnedToast: '已记住',
    personaLabel: '你的名字与身份',
    personaPlaceholder: '例如：我叫林夏，和他合租的室友……',
    backdropToggleLabel: '角色背景虚化',
    clearSearchLabel: '清空',
  },
};

export function getVisibilityLabel(
  visibility: 'all' | 'public' | 'private',
  lang: SupportedLanguage
): string {
  const s = STUDIO_UPGRADE_LABELS[lang];
  if (visibility === 'public') return s.visibilityPublic;
  if (visibility === 'private') return s.visibilityPrivate;
  return s.visibilityAll;
}

export interface AgeModeLabels {
  sectionTitle: string;
  standardTitle: string;
  standardDesc: string;
  adultTitle: string;
  adultDesc: string;
  confirmTitle: string;
  confirmBody: string;
  confirmYes: string;
  confirmNo: string;
  badgeStandard: string;
  badgeAdult: string;
}

export const AGE_MODE_LABELS: Record<SupportedLanguage, AgeModeLabels> = {
  ar: {
    sectionTitle: 'الفئة العمرية وأسلوب التفاعل',
    standardTitle: 'الوضع العادي (أقل من 18 عاماً)',
    standardDesc: 'حوار درامي وودّي مشوّق بالفصحى دون طابع حميمي.',
    adultTitle: 'الوضع العاطفي الحميمي (+18)',
    adultDesc: 'تفاعل دافئ ورومانسي عميق المشاعر للبالغين فقط.',
    confirmTitle: 'تأكيد العمر (+18)',
    confirmBody: 'هل تؤكد أن عمرك 18 عاماً فأكثر لتفعيل الوضع العاطفي الحميمي بين شخصيات راشدة؟',
    confirmYes: 'نعم، عمري 18+',
    confirmNo: 'البقاء في الوضع العادي',
    badgeStandard: 'عادي',
    badgeAdult: '+18 حميمي',
  },
  en: {
    sectionTitle: 'Age & Interaction Tone',
    standardTitle: 'Standard Mode (Under 18)',
    standardDesc: 'Friendly, dramatic, and engaging roleplay with no romance.',
    adultTitle: 'Romantic / Affectionate (+18)',
    adultDesc: 'Deep emotional closeness and warm romance for adults only.',
    confirmTitle: 'Age Confirmation (18+)',
    confirmBody: 'Please confirm that you are 18 years or older to enable the affectionate romantic mode.',
    confirmYes: 'Yes, I am 18+',
    confirmNo: 'Stay on Standard',
    badgeStandard: 'Standard',
    badgeAdult: '18+ Warm',
  },
  fr: {
    sectionTitle: 'Âge & ton d’interaction',
    standardTitle: 'Mode standard (moins de 18 ans)',
    standardDesc: 'Échanges amicaux et dramatiques sans romance.',
    adultTitle: 'Mode affectueux & romantique (+18)',
    adultDesc: 'Proximité émotionnelle et romance réservées aux adultes.',
    confirmTitle: 'Confirmation d’âge (+18)',
    confirmBody: 'Confirmez-vous avoir 18 ans ou plus pour activer le mode romantique ?',
    confirmYes: 'Oui, j’ai 18+',
    confirmNo: 'Rester en standard',
    badgeStandard: 'Standard',
    badgeAdult: '+18',
  },
  es: {
    sectionTitle: 'Edad y tono de interacción',
    standardTitle: 'Modo estándar (menor de 18)',
    standardDesc: 'Conversaciones dramáticas y amistosas sin romance.',
    adultTitle: 'Modo afectivo y romántico (+18)',
    adultDesc: 'Cercanía emocional y romance solo para adultos.',
    confirmTitle: 'Confirmar edad (+18)',
    confirmBody: '¿Confirmas que tienes 18 años o más para activar el modo romántico?',
    confirmYes: 'Sí, tengo 18+',
    confirmNo: 'Seguir en estándar',
    badgeStandard: 'Estándar',
    badgeAdult: '+18',
  },
  ko: {
    sectionTitle: '연령 및 대화 모드',
    standardTitle: '일반 모드 (18세 미만)',
    standardDesc: '로맨스 없이 담백하고 흥미로운 역할극 대화.',
    adultTitle: '감성 로맨스 모드 (+18)',
    adultDesc: '성인 전용의 따뜻하고 애정 어린 로맨스 대화.',
    confirmTitle: '연령 확인 (+18)',
    confirmBody: '성인 전용 감성 로맨스 모드를 켜려면 만 18세 이상임을 확인해 주세요.',
    confirmYes: '네, 18세 이상입니다',
    confirmNo: '일반 모드 유지',
    badgeStandard: '일반',
    badgeAdult: '+18 로맨스',
  },
  ja: {
    sectionTitle: '年齢と会話モード',
    standardTitle: '通常モード（18歳未満）',
    standardDesc: 'ロマンスなしの爽やかでドラマチックな会話。',
    adultTitle: 'ロマンス・親密モード（+18）',
    adultDesc: '成人向けの甘く感情豊かなロマンス表現。',
    confirmTitle: '年齢確認（+18）',
    confirmBody: '18歳以上であることを確認し、ロマンスモードを有効にしますか？',
    confirmYes: 'はい、18歳以上です',
    confirmNo: '通常モードのまま',
    badgeStandard: '通常',
    badgeAdult: '+18',
  },
  zh: {
    sectionTitle: '年龄与互动模式',
    standardTitle: '常规模式（18岁以下）',
    standardDesc: '轻松、戏剧化且友好的正常互动，无恋爱亲密内容。',
    adultTitle: '浪漫亲密模式（+18）',
    adultDesc: '仅限成年人的深情陪伴与温柔浪漫互动。',
    confirmTitle: '年龄确认（+18）',
    confirmBody: '请确认您已年满 18 周岁，以开启浪漫亲密互动模式。',
    confirmYes: '确认已满 18 岁',
    confirmNo: '保持常规模式',
    badgeStandard: '常规',
    badgeAdult: '+18 浪漫',
  },
};
