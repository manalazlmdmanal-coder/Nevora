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
  | 'all'
  | 'anime'
  | 'philosopher'
  | 'cartoon'
  | 'manhwa'
  | 'fantasy'
  | 'scifi'
  | 'mystery'
  | 'celebrity'
  | 'realistic',
  Record<SupportedLanguage, string>
> = {
  all: { ar: 'الكل', en: 'All worlds', fr: 'Tous', es: 'Todos', ko: '전체', ja: 'すべて', zh: '全部' },
  anime: { ar: 'أنمي', en: 'Anime', fr: 'Anime', es: 'Anime', ko: '애니', ja: 'アニメ', zh: '动漫' },
  philosopher: { ar: 'فلاسفة', en: 'Philosophers', fr: 'Philosophes', es: 'Filósofos', ko: '철학자', ja: '哲学者', zh: '哲学家' },
  cartoon: { ar: 'كرتون', en: 'Cartoon', fr: 'Cartoon', es: 'Caricatura', ko: '카툰', ja: 'カートゥーン', zh: '动画卡通' },
  manhwa: { ar: 'مانهوا', en: 'Manhwa', fr: 'Manhwa', es: 'Manhwa', ko: '만화', ja: '漫画', zh: '韩漫' },
  fantasy: { ar: 'فانتازيا وملوك', en: 'Fantasy', fr: 'Fantaisie', es: 'Fantasía', ko: '판타지', ja: 'ファンタジー', zh: '奇幻' },
  scifi: { ar: 'خيال علمي', en: 'Sci-Fi & Cyber', fr: 'Sci-Fi', es: 'Ciencia ficción', ko: 'SF · 사이버', ja: 'SF・サイバー', zh: '科幻赛博' },
  mystery: { ar: 'غموض وتحقيق', en: 'Mystery', fr: 'Mystère', es: 'Misterio', ko: '미스터리', ja: 'ミステリー', zh: '悬疑推理' },
  celebrity: { ar: 'مشاهير ونجوم', en: 'Star / Idol', fr: 'Célébrité', es: 'Famoso / Idol', ko: '셀럽 · 아이돌', ja: 'スター', zh: '明星偶像' },
  realistic: { ar: 'واقعي / يومي', en: 'Realistic / OC', fr: 'Réaliste', es: 'Realista', ko: '현실 · OC', ja: 'リアル', zh: '现实 / 原创' },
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
    photoFieldLabel: 'صورة الشخصية (من معرض الصور أو جاهزة)',
    uploadPhotoButton: 'اختيار صورة من معرض الصور',
    choosePresetLabel: 'أو اختر من معرض الشخصيات الجاهز',
    scenarioFieldLabel: 'الأحداث والأجواء',
    scenarioPlaceholder: 'مثال: ليلةٌ مطيرة على سطح المبنى، أنتما متنافسان لكنّك أنقذته قبل دقائق…',
    firstMsgFieldLabel: 'الرسالة الافتتاحية',
    firstMsgPlaceholder: '*يتوقّف فجأةً وينظر إليك بانفعال* "ما الذي جاء بك إلى هنا؟!"',
    photoRequiredHint: 'اختر صورة من المعرض أو من الصور الجاهزة لإكمال الشخصية.',
    previewLabel: 'معاينة البطاقة',
  },
  en: {
    sceneBannerLabel: 'Scene & events',
    universeFieldLabel: 'World / genre',
    photoFieldLabel: 'Character photo (Gallery or preset)',
    uploadPhotoButton: 'Pick from photo gallery',
    choosePresetLabel: 'Or pick a ready portrait',
    scenarioFieldLabel: 'Story & opening scene',
    scenarioPlaceholder: 'e.g. Rainy rooftop after midnight—you two are rivals trapped in the same storm…',
    firstMsgFieldLabel: 'First message',
    firstMsgPlaceholder: '*Stops and calls out loudly* "Hey—why are you here?!"',
    photoRequiredHint: 'Pick a photo from your gallery or choose a preset.',
    previewLabel: 'Card preview',
  },
  fr: {
    sceneBannerLabel: 'Scène et ambiance',
    universeFieldLabel: 'Univers / genre',
    photoFieldLabel: 'Image du personnage (requise)',
    uploadPhotoButton: 'Choisir dans la galerie',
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
    uploadPhotoButton: 'Elegir de tu galería',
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
    uploadPhotoButton: '사진첩에서 선택',
    choosePresetLabel: '또는 기본 이미지 선택',
    scenarioFieldLabel: '분위기와 시작 사건',
    scenarioPlaceholder: '예: 비 오는 밤 옥상, 라이벌이던 둘이 우연히 단둘이 남았다…',
    firstMsgFieldLabel: '첫 메시지',
    firstMsgPlaceholder: '*걸음을 멈추고 크게 부른다* "잠깐—여기엔 왜 온 거야?!"',
    photoRequiredHint: '이미지를 업로드하거나 선택해야 캐릭터를 만들 수 있어요.',
    previewLabel: '카드 미리보기',
  },
  ja: {
    sceneBannerLabel: '舞台とシチュエーション',
    universeFieldLabel: 'ジャンル・世界観',
    photoFieldLabel: 'キャラ画像（必須）',
    uploadPhotoButton: '写真ギャラリーから選ぶ',
    choosePresetLabel: 'またはプリセットから選択',
    scenarioFieldLabel: '雰囲気・最初の出来事',
    scenarioPlaceholder: '例：雨の降る夜の屋上、ライバル同士が偶然ふたりきりに…',
    firstMsgFieldLabel: '最初のメッセージ',
    firstMsgPlaceholder: '*ピタッと止まって叫ぶ* "おい、なんでここにいるんだ！？"',
    photoRequiredHint: '画像を選ぶかアップロードするとカードが完成します。',
    previewLabel: 'カードプレビュー',
  },
  zh: {
    sceneBannerLabel: '场景与剧情',
    universeFieldLabel: '世界观 / 分类',
    photoFieldLabel: '角色图片（必填）',
    uploadPhotoButton: '从相册选择照片',
    choosePresetLabel: '或选择预设头像',
    scenarioFieldLabel: '背景氛围与开场事件',
    scenarioPlaceholder: '例如：雨夜天台，原本势不两立的宿敌被迫困在一起……',
    firstMsgFieldLabel: '开场白',
    firstMsgPlaceholder: '*猛地停下脚步喊道* "喂——你怎么会在这儿？！"',
    photoRequiredHint: '请从相册选图或选择一个预设形象以完成角色卡。',
    previewLabel: '卡片预览',
  },
};

export function getUniverseLabel(
  universe:
    | 'all'
    | 'anime'
    | 'philosopher'
    | 'cartoon'
    | 'manhwa'
    | 'fantasy'
    | 'scifi'
    | 'mystery'
    | 'celebrity'
    | 'realistic',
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

export interface LaunchLabels {
  brandSubtitle: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  enterAppButton: string;
  featuredTitle: string;
  myCharactersSpace: string;
  myCharactersEmpty: string;
  allCharactersTitle: string;
  backstoryLabel: string;
  backstoryPlaceholder: string;
  speechStyleLabel: string;
  speechStylePlaceholder: string;
  replyChoicesToggle: string;
  chooseReplyHeading: string;
  chooseReplySelected: string;
  useReplyButton: string;
  searchHeading: string;
  searchSubheading: string;
  searchQuickTags: string;
  accountHeading: string;
  accountSubheading: string;
  freePlanTitle: string;
  freePlanDesc: string;
  systemLanguageTitle: string;
  systemLanguageDesc: string;
  openGoogleChatCard: string;
  savedChatsTab: string;
  workspaceChatsTab: string;
  lastActiveLabel: string;
}

export const LAUNCH_LABELS: Record<SupportedLanguage, LaunchLabels> = {
  ar: {
    brandSubtitle: 'محادثات حية وشخصيات بلا قيود',
    welcomeTitle: 'أهلاً بك في عالم NOVERA الليلي',
    welcomeSubtitle:
      'ابتكر شخصياتٍ من الصفر بملامحها وماضيها وطريقة كلامها، وخض محادثاتٍ حماسية متفاعلة مع اختيار الردّ الأنسب وتجربةٍ أساسية مجانية.',
    enterAppButton: 'ابدأ الآن مجاناً',
    featuredTitle: 'شخصيات مختارة لك',
    myCharactersSpace: 'مساحة شخصياتي',
    myCharactersEmpty: 'لم تصنع شخصيةً بعد — اضغط (+) في الأعلى لإنشاء شخصيتك من الصفر.',
    allCharactersTitle: 'استكشف جميع الشخصيات',
    backstoryLabel: 'ماضي الشخصية وحكايتها',
    backstoryPlaceholder: 'مثال: كان حارساً ملكياً منفيّاً بعد خيانة قديمة، ويخفي سرّاً يطارده…',
    speechStyleLabel: 'طريقة الكلام والنبرة',
    speechStylePlaceholder: 'مثال: صوته منخفض لكنّه ينفعل سريعاً، يناديك دائماً بلقبٍ ساخر ويضحك فجأة…',
    replyChoicesToggle: 'ميزة اختيار ردود الشخصية',
    chooseReplyHeading: 'اختر ردّ الشخصية الذي يواصل القصة:',
    chooseReplySelected: 'الردّ المختار',
    useReplyButton: 'اعتماد هذا الردّ',
    searchHeading: 'ابحث عن أي شخصية أو عالم',
    searchSubheading: 'ابحث بالاسم، الماضي، الطبع، أو اختر تصنيفاً للوصول السريع.',
    searchQuickTags: 'وسوم بحث سريعة:',
    accountHeading: 'حسابك ونظام التطبيق',
    accountSubheading: 'إعدادات اللغة، الفئة العمرية، الحساب السحابي، وربط المساحات في مكان واحد.',
    freePlanTitle: 'تجربة أساسية مجانية بالكامل',
    freePlanDesc: 'اصنع الشخصيات، تصفّح المكتبة المتنوعة، واحفظ محادثاتك وعد إليها في أي وقت مجاناً.',
    systemLanguageTitle: 'لغة نظام التطبيق والتفاعل',
    systemLanguageDesc: 'إعدادات اللغة التلقائية ونظام الترجمة أصبحت جزءاً من إعدادات الحساب.',
    openGoogleChatCard: 'فتح مساحات Google Chat (بأسلوب تشاي)',
    savedChatsTab: 'محادثاتي المحفوظة',
    workspaceChatsTab: 'Google Chat',
    lastActiveLabel: 'محادثة محفوظة',
  },
  en: {
    brandSubtitle: 'Alive characters & reactive stories',
    welcomeTitle: 'Step inside NOVERA',
    welcomeSubtitle:
      'Create characters from scratch with their own past and voice, pick how they reply in lively chats, and enjoy a free core experience.',
    enterAppButton: 'Start Free Now',
    featuredTitle: 'Featured tonight',
    myCharactersSpace: 'My Created Characters',
    myCharactersEmpty: 'No custom characters yet — tap (+) at the top to build yours from scratch.',
    allCharactersTitle: 'Explore All Characters',
    backstoryLabel: 'Character backstory & past',
    backstoryPlaceholder: 'e.g. Exiled royal guard hiding a secret after a betrayal years ago…',
    speechStyleLabel: 'Speech style & attitude',
    speechStylePlaceholder: 'e.g. Bold, quick to shout or laugh loudly, always calls you by a nickname…',
    replyChoicesToggle: 'Pick character reply choices',
    chooseReplyHeading: 'Choose which character reaction continues the chat:',
    chooseReplySelected: 'Active choice',
    useReplyButton: 'Use this reply',
    searchHeading: 'Search Characters & Worlds',
    searchSubheading: 'Search by name, personality, past, or pick a category tag below.',
    searchQuickTags: 'Quick tags:',
    accountHeading: 'Account & App System',
    accountSubheading: 'Manage your profile, app language, age mode, and saved chats in one place.',
    freePlanTitle: 'Free Core Experience',
    freePlanDesc: 'Create characters from scratch, explore diverse stories, and save chats anytime for free.',
    systemLanguageTitle: 'App Language System',
    systemLanguageDesc: 'Language and auto-detection preferences now live right inside your system settings.',
    openGoogleChatCard: 'Open Google Chat (Chai view)',
    savedChatsTab: 'Saved Chats',
    workspaceChatsTab: 'Google Chat',
    lastActiveLabel: 'Saved chat',
  },
  fr: {
    brandSubtitle: 'Personnages vivants et récits interactifs',
    welcomeTitle: 'Entrez dans NOVERA',
    welcomeSubtitle:
      'Créez vos personnages de zéro avec leur passé et leur voix, choisissez leurs répliques et profitez d’une expérience gratuite.',
    enterAppButton: 'Commencer gratuitement',
    featuredTitle: 'Sélection du moment',
    myCharactersSpace: 'Mes personnages créés',
    myCharactersEmpty: 'Aucun personnage créé — touchez (+) en haut pour commencer.',
    allCharactersTitle: 'Explorer tous les personnages',
    backstoryLabel: 'Passé et histoire',
    backstoryPlaceholder: 'ex. Ancien garde exilé après une trahison…',
    speechStyleLabel: 'Façon de parler et ton',
    speechStylePlaceholder: 'ex. Direct, expressif, crie quand il s’emporte…',
    replyChoicesToggle: 'Choix des réponses du personnage',
    chooseReplyHeading: 'Choisissez la réponse qui continue l’histoire :',
    chooseReplySelected: 'Choix actif',
    useReplyButton: 'Choisir',
    searchHeading: 'Rechercher un personnage',
    searchSubheading: 'Cherchez par nom, tempérament, univers ou tag rapide.',
    searchQuickTags: 'Tags rapides :',
    accountHeading: 'Compte et système',
    accountSubheading: 'Langue de l’application, âge, profil et discussions sauvegardées.',
    freePlanTitle: 'Expérience de base gratuite',
    freePlanDesc: 'Créez vos personnages et reprenez vos discussions librement.',
    systemLanguageTitle: 'Système de langue',
    systemLanguageDesc: 'Les réglages de langue sont désormais intégrés ici.',
    openGoogleChatCard: 'Ouvrir Google Chat',
    savedChatsTab: 'Discussions',
    workspaceChatsTab: 'Google Chat',
    lastActiveLabel: 'Enregistré',
  },
  es: {
    brandSubtitle: 'Personajes vivos e historias interactivas',
    welcomeTitle: 'Bienvenido a NOVERA',
    welcomeSubtitle:
      'Crea personajes desde cero con su pasado y forma de hablar, elige sus respuestas y disfruta gratis.',
    enterAppButton: 'Empezar gratis',
    featuredTitle: 'Destacados',
    myCharactersSpace: 'Mis personajes creados',
    myCharactersEmpty: 'Aún no creaste ninguno — pulsa (+) arriba para crear uno.',
    allCharactersTitle: 'Explorar personajes',
    backstoryLabel: 'Pasado e historia',
    backstoryPlaceholder: 'ej. Exguardia exiliado tras una traición…',
    speechStyleLabel: 'Forma de hablar',
    speechStylePlaceholder: 'ej. Apasionado, directo, levanta la voz cuando se emociona…',
    replyChoicesToggle: 'Elegir respuestas del personaje',
    chooseReplyHeading: 'Elige la respuesta que continúa el chat:',
    chooseReplySelected: 'Elegida',
    useReplyButton: 'Elegir esta',
    searchHeading: 'Buscar personajes',
    searchSubheading: 'Busca por nombre, pasado, personalidad o categoría.',
    searchQuickTags: 'Etiquetas rápidas:',
    accountHeading: 'Cuenta y sistema',
    accountSubheading: 'Idioma de la app, modo de edad, perfil y chats guardados.',
    freePlanTitle: 'Experiencia básica gratuita',
    freePlanDesc: 'Crea personajes y vuelve a tus chats guardados gratis.',
    systemLanguageTitle: 'Idioma del sistema',
    systemLanguageDesc: 'La configuración de idioma vive dentro de Cuenta.',
    openGoogleChatCard: 'Abrir Google Chat',
    savedChatsTab: 'Guardados',
    workspaceChatsTab: 'Google Chat',
    lastActiveLabel: 'Guardado',
  },
  ko: {
    brandSubtitle: '생생한 캐릭터와 몰입형 대화',
    welcomeTitle: 'NOVERA에 오신 것을 환영합니다',
    welcomeSubtitle:
      '과거와 말투까지 직접 캐릭터를 만들고, 마음에 드는 답변을 골라 대화를 이어가세요.',
    enterAppButton: '무료로 시작하기',
    featuredTitle: '추천 캐릭터',
    myCharactersSpace: '내가 만든 캐릭터 공간',
    myCharactersEmpty: '아직 만든 캐릭터가 없어요 — 상단 (+) 버튼을 눌러 만들어 보세요.',
    allCharactersTitle: '모든 캐릭터 보기',
    backstoryLabel: '과거 이야기',
    backstoryPlaceholder: '예: 배신으로 추방된 전직 왕실 호위기사…',
    speechStyleLabel: '말투와 성격 표현',
    speechStylePlaceholder: '예: 직설적이고 감정이 격하며 별명으로 자주 부른다…',
    replyChoicesToggle: '캐릭터 답변 선택 기능',
    chooseReplyHeading: '이어갈 캐릭터의 반응을 선택하세요:',
    chooseReplySelected: '선택됨',
    useReplyButton: '이 답변 선택',
    searchHeading: '캐릭터 검색',
    searchSubheading: '이름, 성격, 과거, 장르 태그로 원하는 캐릭터를 찾으세요.',
    searchQuickTags: '인기 태그:',
    accountHeading: '계정 및 앱 설정',
    accountSubheading: '언어 설정, 연령 모드, Google 계정 및 저장된 대화를 관리하세요.',
    freePlanTitle: '기본 무료 체험',
    freePlanDesc: '캐릭터 생성과 대화 저장을 무료로 이용할 수 있습니다.',
    systemLanguageTitle: '앱 언어 시스템',
    systemLanguageDesc: '언어 및 자동 감지 설정이 계정 시스템에 통합되었습니다.',
    openGoogleChatCard: 'Google Chat 열기',
    savedChatsTab: '저장된 대화',
    workspaceChatsTab: 'Google Chat',
    lastActiveLabel: '저장됨',
  },
  ja: {
    brandSubtitle: '感情豊かなキャラクター会話',
    welcomeTitle: 'NOVERA へようこそ',
    welcomeSubtitle:
      '過去や話し方まで自由にキャラを作成し、返信候補を選びながら没入感のある会話を無料で楽しめます。',
    enterAppButton: '無料ではじめる',
    featuredTitle: '注目キャラクター',
    myCharactersSpace: 'マイキャラクター空間',
    myCharactersEmpty: 'まだ作成したキャラがいません — 上の (+) から作成できます。',
    allCharactersTitle: 'すべてのキャラクター',
    backstoryLabel: '過去・バックストーリー',
    backstoryPlaceholder: '例：かつての裏切りで追放された元近衛騎士…',
    speechStyleLabel: '話し方・口調',
    speechStylePlaceholder: '例：感情豊かで勢いがあり、すぐ呼びかけてくる…',
    replyChoicesToggle: '返信候補を選ぶ機能',
    chooseReplyHeading: '続けたいキャラの反応を選んでください:',
    chooseReplySelected: '選択中',
    useReplyButton: 'これを選ぶ',
    searchHeading: 'キャラクター検索',
    searchSubheading: '名前、過去、性格、ジャンルから素早く探せます。',
    searchQuickTags: 'クイックタグ:',
    accountHeading: 'アカウントとシステム',
    accountSubheading: '言語、年齢モード、Googleアカウント、保存された会話を管理。',
    freePlanTitle: '基本体験は無料',
    freePlanDesc: 'キャラ作成や会話の保存・再開をいつでも無料で使えます。',
    systemLanguageTitle: 'アプリ言語システム',
    systemLanguageDesc: '言語設定はこのアカウント画面に統合されています。',
    openGoogleChatCard: 'Google Chat を開く',
    savedChatsTab: '保存された会話',
    workspaceChatsTab: 'Google Chat',
    lastActiveLabel: '保存済み',
  },
  zh: {
    brandSubtitle: '鲜活角色与沉浸式互动对话',
    welcomeTitle: '欢迎来到 NOVERA',
    welcomeSubtitle:
      '从零打造拥有过去与独特说话方式的角色，挑选最心动的回复继续剧情，尽享免费基础体验。',
    enterAppButton: '立即免费开始',
    featuredTitle: '今日精选角色',
    myCharactersSpace: '我的角色空间',
    myCharactersEmpty: '还没有自建角色 — 点击顶部 (+) 按钮从零创建。',
    allCharactersTitle: '探索全部角色',
    backstoryLabel: '角色过去与身世',
    backstoryPlaceholder: '例如：曾遭背叛而被流放的王室守卫……',
    speechStyleLabel: '说话方式与语气',
    speechStylePlaceholder: '例如：情绪热烈直接，爱喊昵称，兴奋时会大笑……',
    replyChoicesToggle: '角色回复多选功能',
    chooseReplyHeading: '选择你希望延续剧情的角色反应：',
    chooseReplySelected: '已选中',
    useReplyButton: '采用此回复',
    searchHeading: '搜索角色与世界观',
    searchSubheading: '按姓名、性格、过去或标签快速筛选所有角色。',
    searchQuickTags: '快捷标签：',
    accountHeading: '账号与系统设置',
    accountSubheading: '在统一的系统中心管理应用语言、年龄模式、账号与保存的对话。',
    freePlanTitle: '免费基础体验',
    freePlanDesc: '从零创建角色、畅聊互动并随时保存回到历史对话。',
    systemLanguageTitle: '应用语言系统',
    systemLanguageDesc: '语言切换与自动检测已整合至系统设置内。',
    openGoogleChatCard: '打开 Google Chat 空间',
    savedChatsTab: '已保存对话',
    workspaceChatsTab: 'Google Chat',
    lastActiveLabel: '已保存',
  },
};

export interface LoungeLabels {
  navHome: string;
  navFavorites: string;
  navChats: string;
  navCreate: string;
  navProfile: string;
  greetingPrefix: string;
  guestName: string;
  whatToDoToday: string;
  searchCharacterInput: string;
  suggestionsForYou: string;
  seeAllCharacters: string;
  favoritesTitle: string;
  favoritesSubtitle: string;
  favoritesEmpty: string;
  browseCharactersBtn: string;
  originalCharacterTag: string;
}

export const LOUNGE_LABELS: Record<SupportedLanguage, LoungeLabels> = {
  ar: {
    navHome: 'الرئيسية',
    navFavorites: 'المفضلة',
    navChats: 'المحادثات',
    navCreate: 'إنشاء',
    navProfile: 'الملف الشخصي',
    greetingPrefix: 'مرحباً،',
    guestName: 'ضيفنا',
    whatToDoToday: 'ماذا تريد أن تفعل اليوم؟',
    searchCharacterInput: 'ابحث عن شخصية…',
    suggestionsForYou: 'اقتراحات لك',
    seeAllCharacters: 'عرض جميع الشخصيات',
    favoritesTitle: 'شخصياتك المفضّلة',
    favoritesSubtitle: 'الشخصيات التي ميّزتها بنجمة لتعود إلى محادثاتها في أي وقت.',
    favoritesEmpty: 'لم تضف أي شخصية إلى المفضلة بعد — اضغط على النجمة ☆ في بطاقة أي شخصية لحفظها هنا.',
    browseCharactersBtn: 'استكشاف الشخصيات',
    originalCharacterTag: 'شخصية مميزة',
  },
  en: {
    navHome: 'Home',
    navFavorites: 'Favorites',
    navChats: 'Chats',
    navCreate: 'Create',
    navProfile: 'Profile',
    greetingPrefix: 'Welcome,',
    guestName: 'Traveler',
    whatToDoToday: 'What do you want to do today?',
    searchCharacterInput: 'Search for a character…',
    suggestionsForYou: 'Suggested for you',
    seeAllCharacters: 'Browse all characters',
    favoritesTitle: 'Your Favorites',
    favoritesSubtitle: 'Starred characters ready whenever you want to jump back into their story.',
    favoritesEmpty: 'No favorites yet — tap the star icon on any character card to pin them here.',
    browseCharactersBtn: 'Explore characters',
    originalCharacterTag: 'Featured',
  },
  fr: {
    navHome: 'Accueil',
    navFavorites: 'Favoris',
    navChats: 'Chats',
    navCreate: 'Créer',
    navProfile: 'Profil',
    greetingPrefix: 'Bonjour,',
    guestName: 'Voyageur',
    whatToDoToday: 'Que veux-tu faire aujourd’hui ?',
    searchCharacterInput: 'Chercher un personnage…',
    suggestionsForYou: 'Suggestions pour toi',
    seeAllCharacters: 'Voir tous',
    favoritesTitle: 'Vos Favoris',
    favoritesSubtitle: 'Retrouvez ici vos personnages étoilés à tout moment.',
    favoritesEmpty: 'Aucun favori pour l’instant — touchez l’étoile sur une carte.',
    browseCharactersBtn: 'Explorer',
    originalCharacterTag: 'Original',
  },
  es: {
    navHome: 'Inicio',
    navFavorites: 'Favoritos',
    navChats: 'Chats',
    navCreate: 'Crear',
    navProfile: 'Perfil',
    greetingPrefix: 'Hola,',
    guestName: 'Viajero',
    whatToDoToday: '¿Qué quieres hacer hoy?',
    searchCharacterInput: 'Buscar un personaje…',
    suggestionsForYou: 'Sugerencias para ti',
    seeAllCharacters: 'Ver todos',
    favoritesTitle: 'Tus Favoritos',
    favoritesSubtitle: 'Tus personajes con estrella listos para continuar cuando quieras.',
    favoritesEmpty: 'Sin favoritos aún — toca la estrella en cualquier tarjeta.',
    browseCharactersBtn: 'Explorar',
    originalCharacterTag: 'Destacado',
  },
  ko: {
    navHome: '홈',
    navFavorites: '즐겨찾기',
    navChats: '대화',
    navCreate: '만들기',
    navProfile: '프로필',
    greetingPrefix: '환영합니다,',
    guestName: '게스트',
    whatToDoToday: '오늘 어떤 이야기를 나눌까요?',
    searchCharacterInput: '캐릭터 검색…',
    suggestionsForYou: '당신을 위한 추천',
    seeAllCharacters: '전체 보기',
    favoritesTitle: '즐겨찾는 캐릭터',
    favoritesSubtitle: '별표를 눌러 저장한 캐릭터들과 언제든 대화를 이어가세요.',
    favoritesEmpty: '아직 즐겨찾기가 없어요 — 카드의 별 아이콘을 눌러 추가해 보세요.',
    browseCharactersBtn: '캐릭터 둘러보기',
    originalCharacterTag: '추천',
  },
  ja: {
    navHome: 'ホーム',
    navFavorites: 'お気に入り',
    navChats: '会話',
    navCreate: '作成',
    navProfile: 'プロフィール',
    greetingPrefix: 'ようこそ、',
    guestName: 'ゲスト',
    whatToDoToday: '今日は何をしますか？',
    searchCharacterInput: 'キャラクターを検索…',
    suggestionsForYou: 'あなたへのおすすめ',
    seeAllCharacters: 'すべて見る',
    favoritesTitle: 'お気に入り',
    favoritesSubtitle: '星をつけたお気に入りのキャラクターとすぐに話せます。',
    favoritesEmpty: 'お気に入りはまだありません — カードの星マークを押して追加してください。',
    browseCharactersBtn: 'キャラを探す',
    originalCharacterTag: '注目',
  },
  zh: {
    navHome: '首页',
    navFavorites: '收藏',
    navChats: '对话',
    navCreate: '创建',
    navProfile: '个人资料',
    greetingPrefix: '你好，',
    guestName: '旅人',
    whatToDoToday: '今天想做些什么？',
    searchCharacterInput: '搜索角色…',
    suggestionsForYou: '为你推荐',
    seeAllCharacters: '查看全部角色',
    favoritesTitle: '我的收藏',
    favoritesSubtitle: '随时回到你标星收藏的角色世界继续畅聊。',
    favoritesEmpty: '还没有收藏角色 — 点击任意角色卡上的星标即可收藏。',
    browseCharactersBtn: '探索角色',
    originalCharacterTag: '精选',
  },
};

export interface SetupWizardLabels {
  setupTitle: string;
  step1Label: string;
  step2Label: string;
  nameLabel: string;
  namePlaceholder: string;
  taglineLabel: string;
  taglinePlaceholder: string;
  firstMessageTitle: string;
  generateButton: string;
  generatingButton: string;
  editButton: string;
  doneEditButton: string;
  memoryTitle: string;
  memoryHint: string;
  memoryPlaceholder: string;
  moreOptionsLabel: string;
  continueButton: string;
  backButton: string;
  finishButton: string;
  firstMessageAutoFallback: string;
}

export const SETUP_WIZARD_LABELS: Record<SupportedLanguage, SetupWizardLabels> = {
  ar: {
    setupTitle: 'إعداد الشخصية',
    step1Label: 'الاسم والصورة',
    step2Label: 'الحكاية والرسالة الأولى',
    nameLabel: 'اسم الشخصية',
    namePlaceholder: 'مثال: قيصر…',
    taglineLabel: 'وصف مختصر (اختياري)',
    taglinePlaceholder: 'مثال: وريث مافيا ألماني مهووس بجيسيكا…',
    firstMessageTitle: 'الرسالة الأولى',
    generateButton: 'توليد',
    generatingButton: 'جارٍ التوليد…',
    editButton: 'تعديل',
    doneEditButton: 'حفظ النص',
    memoryTitle: 'الحكاية والذاكرة (حتى 6000 حرف)',
    memoryHint: 'اكتب قصة الشخصية، ماضيها، الموقف، ومن تحب أو تلاحق بالتفصيل — وسيحفظها الذكاء الاصطناعي كاملةً في الذاكرة.',
    memoryPlaceholder:
      'مثال: قيصر شابٌّ ألمانيّ ثريّ كان ابناً لرئيس مافيا متسلّط يبلغ من العمر 30 عاماً، عاش طفولته خوفاً من والده الذي يجهّزه لخلافته. بعد 23 سنةً التقى بفتاةٍ تُدعى جيسيكا باركر، ومنذ ذلك اليوم أصبح متعلّقاً بها بل مهووساً يتتبّعها ويعرف كلّ صغيرةٍ وكبيرةٍ عنها…',
    moreOptionsLabel: 'خيارات إضافية (النوع، الخصوصية، لغة الرد)',
    continueButton: 'متابعة',
    backButton: 'رجوع',
    finishButton: 'حفظ وبدء الدردشة',
    firstMessageAutoFallback: 'اضغط «توليد» ليكتب الذكاء الاصطناعي رسالةً افتتاحيةً حيّةً من حكايتك…',
  },
  en: {
    setupTitle: 'Setup',
    step1Label: 'Name & Photo',
    step2Label: 'Story & First Message',
    nameLabel: 'Character Name',
    namePlaceholder: 'e.g. Caesar…',
    taglineLabel: 'Short tagline (optional)',
    taglinePlaceholder: 'e.g. Obsessed Mafia Heir…',
    firstMessageTitle: 'First message',
    generateButton: 'Generate',
    generatingButton: 'Generating…',
    editButton: 'Edit',
    doneEditButton: 'Done',
    memoryTitle: 'Memory & Story (up to 6,000 chars)',
    memoryHint: 'Write their full story, backstory, obsession, and opening scene—saved directly into character memory.',
    memoryPlaceholder:
      'e.g. Caesar, a wealthy 30-year-old German mafia heir raised in fear of his ruthless father, met Jessica Parker and became deeply obsessed with tracking every detail of her life…',
    moreOptionsLabel: 'Extra options (World, Privacy, Language)',
    continueButton: 'Continue',
    backButton: 'Back',
    finishButton: 'Create & Start Chat',
    firstMessageAutoFallback: 'Tap Generate to craft a vivid opening line straight from your story…',
  },
  fr: {
    setupTitle: 'Configuration',
    step1Label: 'Nom & Photo',
    step2Label: 'Histoire & Premier message',
    nameLabel: 'Nom du personnage',
    namePlaceholder: 'ex. César…',
    taglineLabel: 'Sous-titre court (optionnel)',
    taglinePlaceholder: 'ex. Héritier de la mafia…',
    firstMessageTitle: 'Premier message',
    generateButton: 'Générer',
    generatingButton: 'Création…',
    editButton: 'Modifier',
    doneEditButton: 'Valider',
    memoryTitle: 'Mémoire & Histoire (6000 car.)',
    memoryHint: 'Écrivez toute l’histoire, le passé et la scène initiale librement.',
    memoryPlaceholder: 'Racontez l’histoire complète du personnage et sa relation avec vous…',
    moreOptionsLabel: 'Options supplémentaires',
    continueButton: 'Continuer',
    backButton: 'Retour',
    finishButton: 'Créer et discuter',
    firstMessageAutoFallback: 'Appuyez sur Générer pour créer un message d’ouverture vivant…',
  },
  es: {
    setupTitle: 'Configuración',
    step1Label: 'Nombre y Foto',
    step2Label: 'Historia y Primer mensaje',
    nameLabel: 'Nombre del personaje',
    namePlaceholder: 'ej. César…',
    taglineLabel: 'Descripción corta (opcional)',
    taglinePlaceholder: 'ej. Heredero de la mafia…',
    firstMessageTitle: 'Primer mensaje',
    generateButton: 'Generar',
    generatingButton: 'Generando…',
    editButton: 'Editar',
    doneEditButton: 'Listo',
    memoryTitle: 'Memoria e Historia (hasta 6000 car.)',
    memoryHint: 'Escribe toda la historia, el pasado y la escena sin límites cortos.',
    memoryPlaceholder: 'Escribe aquí la historia completa y la situación inicial…',
    moreOptionsLabel: 'Opciones extra',
    continueButton: 'Continuar',
    backButton: 'Atrás',
    finishButton: 'Crear y chatear',
    firstMessageAutoFallback: 'Pulsa Generar para crear un primer mensaje directo de tu historia…',
  },
  ko: {
    setupTitle: '설정',
    step1Label: '이름 및 사진',
    step2Label: '스토리 & 첫 메시지',
    nameLabel: '캐릭터 이름',
    namePlaceholder: '예: 카이사르…',
    taglineLabel: '한 줄 소개 (선택)',
    taglinePlaceholder: '예: 집착 강한 마피아 후계자…',
    firstMessageTitle: '첫 메시지',
    generateButton: '생성',
    generatingButton: '생성 중…',
    editButton: '편집',
    doneEditButton: '완료',
    memoryTitle: '스토리 & 기억 (최대 6,000자)',
    memoryHint: '캐릭터의 과거와 집착, 장면을 길고 자세하게 작성하면 기억에 그대로 저장됩니다.',
    memoryPlaceholder: '캐릭터의 배경 스토리와 첫 만남 상황을 자유롭게 적어주세요…',
    moreOptionsLabel: '추가 옵션 (장르, 공개 설정, 언어)',
    continueButton: '계속하기',
    backButton: '뒤로',
    finishButton: '저장하고 대화 시작',
    firstMessageAutoFallback: '생성을 눌러 스토리에 맞는 첫 대사를 만들어 보세요…',
  },
  ja: {
    setupTitle: 'セットアップ',
    step1Label: '名前と画像',
    step2Label: 'ストーリー＆最初のセリフ',
    nameLabel: 'キャラクター名',
    namePlaceholder: '例：カエサル…',
    taglineLabel: '短い紹介（任意）',
    taglinePlaceholder: '例：冷徹なマフィアの後継者…',
    firstMessageTitle: '最初のメッセージ',
    generateButton: '生成',
    generatingButton: '生成中…',
    editButton: '編集',
    doneEditButton: '完了',
    memoryTitle: 'ストーリー＆記憶（最大6,000文字）',
    memoryHint: '過去や関係性、シーンの詳細を長く書くとそのまま記憶に反映されます。',
    memoryPlaceholder: 'キャラクターの背景ストーリーや出会いのシーンを自由に書いてください…',
    moreOptionsLabel: '詳細オプション',
    continueButton: '続ける',
    backButton: '戻る',
    finishButton: '作成してチャット開始',
    firstMessageAutoFallback: '「生成」を押すとストーリーに沿った最初のセリフを作成します…',
  },
  zh: {
    setupTitle: '快速设置',
    step1Label: '姓名与头像',
    step2Label: '故事背景与开场白',
    nameLabel: '角色名字',
    namePlaceholder: '例如：凯撒…',
    taglineLabel: '一句话定位（可选）',
    taglinePlaceholder: '例如：偏执的德国黑手党继承人…',
    firstMessageTitle: '第一条消息',
    generateButton: 'AI生成',
    generatingButton: '生成中…',
    editButton: '编辑',
    doneEditButton: '完成',
    memoryTitle: '完整故事与记忆（最多 6000 字）',
    memoryHint: '直接写下完整背景故事、过去经历与偏执细节，系统将完整写入长期记忆。',
    memoryPlaceholder: '在这里写下完整的人物经历、关系与开场事件……',
    moreOptionsLabel: '更多选项',
    continueButton: '继续',
    backButton: '返回',
    finishButton: '保存并开始聊天',
    firstMessageAutoFallback: '点击“AI生成”，根据你的故事自动创作开场白……',
  },
};

export interface ChatsListLabels {
  chatsHeading: string;
  chatsSearchPlaceholder: string;
  newChatButton: string;
  emptyChats: string;
  activeChatBadge: string;
}

export const CHATS_LIST_LABELS: Record<SupportedLanguage, ChatsListLabels> = {
  ar: {
    chatsHeading: 'المحادثات',
    chatsSearchPlaceholder: 'ابحث في المحادثات أو الشخصيات…',
    newChatButton: 'شخصية جديدة',
    emptyChats: 'لا توجد محادثات مطابقة بعد.',
    activeChatBadge: 'نشطة الآن',
  },
  en: {
    chatsHeading: 'Chats',
    chatsSearchPlaceholder: 'Search conversations…',
    newChatButton: 'New character',
    emptyChats: 'No matching chats yet.',
    activeChatBadge: 'Active',
  },
  fr: {
    chatsHeading: 'Discussions',
    chatsSearchPlaceholder: 'Rechercher une discussion…',
    newChatButton: 'Nouveau personnage',
    emptyChats: 'Aucune discussion correspondante.',
    activeChatBadge: 'Actif',
  },
  es: {
    chatsHeading: 'Chats',
    chatsSearchPlaceholder: 'Buscar conversaciones…',
    newChatButton: 'Nuevo personaje',
    emptyChats: 'No hay chats que coincidan.',
    activeChatBadge: 'Activo',
  },
  ko: {
    chatsHeading: '대화 목록',
    chatsSearchPlaceholder: '대화 검색…',
    newChatButton: '새 캐릭터',
    emptyChats: '일치하는 대화가 없어요.',
    activeChatBadge: '대화 중',
  },
  ja: {
    chatsHeading: 'チャット一覧',
    chatsSearchPlaceholder: '会話を検索…',
    newChatButton: '新規キャラ',
    emptyChats: '該当するチャットがありません。',
    activeChatBadge: '会話中',
  },
  zh: {
    chatsHeading: '全部对话',
    chatsSearchPlaceholder: '搜索对话或角色…',
    newChatButton: '创建角色',
    emptyChats: '暂无匹配的对话。',
    activeChatBadge: '当前对话',
  },
};

export interface PersonaLabels {
  modalTitle: string;
  newPersonaTitle: string;
  switchPersonaHint: string;
  myNameLabel: string;
  myNamePlaceholder: string;
  myDescriptionLabel: string;
  myDescriptionPlaceholder: string;
  setAsDefaultLabel: string;
  savePersonaButton: string;
  addNewPersonaButton: string;
  defaultBadge: string;
  noPersonaOption: string;
  managePersonasButton: string;
  chipSpecies: string;
  chipBackstory: string;
  chipLikes: string;
  chipDislikes: string;
}

export const PERSONA_LABELS: Record<SupportedLanguage, PersonaLabels> = {
  ar: {
    modalTitle: 'هويّتك في هذه الدردشة',
    newPersonaTitle: 'هويّة جديدة',
    switchPersonaHint: 'اختر كيف تراك الشخصية وتناديك داخل هذه المحادثة.',
    myNameLabel: 'اسمي',
    myNamePlaceholder: 'مثال: جيسيكا باركر…',
    myDescriptionLabel: 'وصفي وحكايتي',
    myDescriptionPlaceholder: 'مثال: فتاة ذكيّة وهادئة تدرس الهندسة المعمارية وتحبّ القهوة الليلية…',
    setAsDefaultLabel: 'تعيين كهويّة افتراضية',
    savePersonaButton: 'حفظ الهويّة',
    addNewPersonaButton: 'إنشاء هويّة جديدة',
    defaultBadge: 'افتراضية',
    noPersonaOption: 'تفاعل طبيعي بدون هويّة محددة',
    managePersonasButton: 'إدارة هويّاتي',
    chipSpecies: 'النوع / الصفة',
    chipBackstory: '+ الخلفية',
    chipLikes: '+ ما أحبّ',
    chipDislikes: '+ ما أكره',
  },
  en: {
    modalTitle: 'Chat Persona',
    newPersonaTitle: 'New Persona',
    switchPersonaHint: 'Choose a different persona for how this character knows and addresses you.',
    myNameLabel: 'My Name',
    myNamePlaceholder: 'e.g. Jessica Parker…',
    myDescriptionLabel: 'My Description',
    myDescriptionPlaceholder: 'Describe who you are, your backstory, likes, and attitude in this story…',
    setAsDefaultLabel: 'Set as Default',
    savePersonaButton: 'Save',
    addNewPersonaButton: 'New Persona',
    defaultBadge: 'Default',
    noPersonaOption: 'Default guest (no persona)',
    managePersonasButton: 'Personas',
    chipSpecies: 'Species',
    chipBackstory: '+ Backstory',
    chipLikes: '+ Likes',
    chipDislikes: '+ Dislikes',
  },
  fr: {
    modalTitle: 'Persona du chat',
    newPersonaTitle: 'Nouveau Persona',
    switchPersonaHint: 'Choisissez comment le personnage vous voit dans cette discussion.',
    myNameLabel: 'Mon nom',
    myNamePlaceholder: 'ex. Jessica…',
    myDescriptionLabel: 'Ma description',
    myDescriptionPlaceholder: 'Décrivez votre rôle, votre passé et vos goûts…',
    setAsDefaultLabel: 'Définir par défaut',
    savePersonaButton: 'Enregistrer',
    addNewPersonaButton: 'Nouveau Persona',
    defaultBadge: 'Par défaut',
    noPersonaOption: 'Sans persona spécifique',
    managePersonasButton: 'Mes Personas',
    chipSpecies: 'Espèce',
    chipBackstory: '+ Passé',
    chipLikes: '+ J’aime',
    chipDislikes: '+ Je n’aime pas',
  },
  es: {
    modalTitle: 'Tu Persona',
    newPersonaTitle: 'Nueva Persona',
    switchPersonaHint: 'Elige una persona distinta para cada conversación.',
    myNameLabel: 'Mi nombre',
    myNamePlaceholder: 'ej. Jessica…',
    myDescriptionLabel: 'Mi descripción',
    myDescriptionPlaceholder: 'Describe quién eres, tu historia, gustos y personalidad…',
    setAsDefaultLabel: 'Usar por defecto',
    savePersonaButton: 'Guardar',
    addNewPersonaButton: 'Nueva Persona',
    defaultBadge: 'Predeterminada',
    noPersonaOption: 'Sin persona específica',
    managePersonasButton: 'Personas',
    chipSpecies: 'Especie',
    chipBackstory: '+ Historia',
    chipLikes: '+ Gustos',
    chipDislikes: '+ Disgustos',
  },
  ko: {
    modalTitle: '대화 페르소나',
    newPersonaTitle: '새 페르소나',
    switchPersonaHint: '대화마다 다른 내 프로필과 설정을 적용할 수 있어요.',
    myNameLabel: '내 이름',
    myNamePlaceholder: '예: 제시카…',
    myDescriptionLabel: '내 설명',
    myDescriptionPlaceholder: '성격, 배경 스토리, 좋아하는 것 등을 자유롭게 적어주세요…',
    setAsDefaultLabel: '기본으로 설정',
    savePersonaButton: '저장',
    addNewPersonaButton: '새 페르소나',
    defaultBadge: '기본',
    noPersonaOption: '페르소나 없이 대화',
    managePersonasButton: '페르소나 관리',
    chipSpecies: '종족 / 역할',
    chipBackstory: '+ 배경',
    chipLikes: '+ 호',
    chipDislikes: '+ 불호',
  },
  ja: {
    modalTitle: 'チャット用ペルソナ',
    newPersonaTitle: '新規ペルソナ',
    switchPersonaHint: 'チャットごとに違う自分のプロフィールを使えます。',
    myNameLabel: '自分の名前',
    myNamePlaceholder: '例：ジェシカ…',
    myDescriptionLabel: '自己紹介・設定',
    myDescriptionPlaceholder: '立場、過去、好きなこと・嫌いなことを自由に書いてください…',
    setAsDefaultLabel: 'デフォルトに設定',
    savePersonaButton: '保存',
    addNewPersonaButton: '新規ペルソナ',
    defaultBadge: 'デフォルト',
    noPersonaOption: 'ペルソナなし',
    managePersonasButton: 'ペルソナ管理',
    chipSpecies: '種族・立場',
    chipBackstory: '+ 経歴',
    chipLikes: '+ 好き',
    chipDislikes: '+ 嫌い',
  },
  zh: {
    modalTitle: '当前聊天人设',
    newPersonaTitle: '新建人设',
    switchPersonaHint: '为不同的对话切换不同的身份设定。',
    myNameLabel: '我的名字',
    myNamePlaceholder: '例如：杰西卡…',
    myDescriptionLabel: '我的设定描述',
    myDescriptionPlaceholder: '写下你的身份背景、性格特点和喜好……',
    setAsDefaultLabel: '设为默认人设',
    savePersonaButton: '保存',
    addNewPersonaButton: '新建人设',
    defaultBadge: '默认',
    noPersonaOption: '不使用人设',
    managePersonasButton: '我的聊天人设',
    chipSpecies: '种族/身份',
    chipBackstory: '+ 背景故事',
    chipLikes: '+ 喜欢',
    chipDislikes: '+ 讨厌',
  },
};

