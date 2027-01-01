import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  Hash,
  Menu,
  MessageSquare,
  Palette,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  SmilePlus,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type { SupportedLanguage } from '../types/novera';
import { PRESET_PORTRAITS } from '../data/characters';
import {
  clearGoogleChatAccessToken,
  connectGoogleChat,
  GOOGLE_CHAT_CONFIG_URL,
  GOOGLE_CLOUD_PROJECT_ID,
  type FirebaseUser,
} from '../lib/firebase';
import {
  addGoogleChatReaction,
  createGoogleChatSpace,
  deleteGoogleChatMessage,
  deleteGoogleChatSpace,
  GoogleChatApiError,
  listGoogleChatMemberships,
  listGoogleChatMessages,
  listGoogleChatSpaces,
  sendGoogleChatMessage,
  updateGoogleChatMessage,
  type GoogleChatMembership,
  type GoogleChatMessage,
  type GoogleChatSpace,
} from '../lib/googleChat';
import {
  detectTextLanguage,
  formatMessageTime,
  getLanguageMeta,
  SUPPORTED_LANGUAGES,
} from '../lib/languageDetect';
import { RichMessageText } from './RichMessageText';

interface GoogleChatStrings {
  title: string;
  subtitle: string;
  connectTitle: string;
  connectBody: string;
  prereqHeading: string;
  prereqWorkspace: string;
  prereqConfig: string;
  openConsoleLink: string;
  signInButton: string;
  signingIn: string;
  reconnectButton: string;
  disconnectButton: string;
  spacesHeading: string;
  searchSpacesPlaceholder: string;
  newSpaceButton: string;
  newSpaceNameLabel: string;
  newSpaceNamePlaceholder: string;
  newSpaceDescLabel: string;
  newSpaceDescPlaceholder: string;
  quickTemplatesLabel: string;
  spaceThemeLabel: string;
  toggleBackdropLabel: string;
  createSpaceSubmit: string;
  refreshButton: string;
  noSpacesTitle: string;
  noSpacesBody: string;
  selectSpacePrompt: string;
  noMessagesTitle: string;
  noMessagesBody: string;
  membersButton: string;
  membersHeading: string;
  noMembersFound: string;
  deleteSpaceButton: string;
  composerPlaceholder: string;
  sendButton: string;
  editButton: string;
  deleteButton: string;
  saveButton: string;
  cancelButton: string;
  confirmButton: string;
  retryButton: string;
  notConfiguredHeading: string;
  authExpiredNote: string;
  confirmSendTitle: string;
  confirmSendBody: string;
  confirmEditTitle: string;
  confirmEditBody: string;
  confirmDeleteMsgTitle: string;
  confirmDeleteMsgBody: string;
  confirmCreateSpaceTitle: string;
  confirmCreateSpaceBody: string;
  confirmDeleteSpaceTitle: string;
  confirmDeleteSpaceBody: string;
  confirmReactionTitle: string;
  confirmReactionBody: string;
  dmLabel: string;
  groupChatLabel: string;
  spaceLabel: string;
  executingAction: string;
  suggestRepliesButton: string;
  generatingDrafts: string;
  rerollDraftsButton: string;
  draftSwitcherLabel: string;
  draftLangLabel: string;
  youLabel: string;
  noMessagesHint: string;
}

const CHAT_STRINGS: Record<SupportedLanguage, GoogleChatStrings> = {
  ar: {
    title: 'Google Chat',
    subtitle: 'تصفّح مساحات Google Chat بأجواء تشاي، بدّل صياغة الردود، وأرسل الرسائل بإذنك المباشر.',
    connectTitle: 'ربط حساب Google Chat',
    connectBody:
      'يتيح لك الربط استعراض المساحات والرسائل المباشرة، ومطالعة المحادثات والأعضاء، وتبديل مسودات الردود، وإرسال الرسائل والتفاعلات، وإنشاء المساحات عبر حسابك.',
    prereqHeading: 'متطلّبات تشغيل Google Chat API:',
    prereqWorkspace:
      'حساب Google Workspace للأعمال أو المؤسسات يتيح استخدام Google Chat (حسابات ‎@gmail.com الفردية غير مدعومة).',
    prereqConfig:
      'إعداد تطبيق Google Chat (الاسم والصورة والوصف) من صفحة Google Chat API > Configuration في Google Cloud Console.',
    openConsoleLink: 'فتح إعدادات Google Chat في Cloud Console',
    signInButton: 'Sign in with Google',
    signingIn: 'جارٍ التحقّق والربط…',
    reconnectButton: 'إعادة ربط Google Chat',
    disconnectButton: 'قطع الاتصال',
    spacesHeading: 'المساحات والمحادثات',
    searchSpacesPlaceholder: 'ابحث في المساحات…',
    newSpaceButton: 'مساحة جديدة',
    newSpaceNameLabel: 'اسم المساحة',
    newSpaceNamePlaceholder: 'مثال: فريق التصميم أو جلسة أفكار',
    newSpaceDescLabel: 'الوصف (اختياري)',
    newSpaceDescPlaceholder: 'موضوع المساحة أو غرضها…',
    quickTemplatesLabel: 'قوالب سريعة:',
    spaceThemeLabel: 'مظهر وخلفية المساحة (محلي)',
    toggleBackdropLabel: 'إظهار/إخفاء الخلفية',
    createSpaceSubmit: 'إنشاء المساحة',
    refreshButton: 'تحديث',
    noSpacesTitle: 'لا توجد مساحات متاحة',
    noSpacesBody: 'لم يعثر حسابك على أي مساحات في Google Chat حتى الآن؛ يمكنك إنشاء مساحة جديدة.',
    selectSpacePrompt: 'اختر مساحة لعرض رسائلها المباشرة بأجواء تشاي.',
    noMessagesTitle: 'لا توجد رسائل بعد',
    noMessagesBody: 'هذه المساحة فارغة؛ يمكنك كتابة أول رسالة أو اقتراح افتتاحية بالأسفل.',
    membersButton: 'الأعضاء',
    membersHeading: 'أعضاء المساحة',
    noMembersFound: 'لم يظهر أعضاء في هذه المساحة.',
    deleteSpaceButton: 'حذف المساحة',
    composerPlaceholder: 'اكتب رسالتك أو اضغط «اقتراح ردود» للتبديل بين الصياغات…',
    sendButton: 'إرسال',
    editButton: 'تعديل',
    deleteButton: 'حذف',
    saveButton: 'حفظ',
    cancelButton: 'إلغاء',
    confirmButton: 'تأكيد وتنفيذ',
    retryButton: 'إعادة المحاولة',
    notConfiguredHeading: 'تطبيق Google Chat غير مُعدّ بعد في المشروع',
    authExpiredNote: 'انتهت صلاحية الجلسة أو تنقصها أذونات الوصول؛ يُرجى إعادة الربط.',
    confirmSendTitle: 'تأكيد إرسال رسالة إلى Google Chat',
    confirmSendBody: 'سيتمّ نشر هذه الرسالة باسمك في مساحة "{target}". هل تريد المتابعة؟',
    confirmEditTitle: 'تأكيد تعديل الرسالة',
    confirmEditBody: 'سيتمّ تحديث نصّ رسالتك في مساحة "{target}" على النحو الآتي:',
    confirmDeleteMsgTitle: 'تأكيد حذف الرسالة نهائياً',
    confirmDeleteMsgBody: 'هل أنت متأكّد من حذف هذه الرسالة من "{target}"؟ لا يمكن التراجع عن هذا الإجراء.',
    confirmCreateSpaceTitle: 'تأكيد إنشاء مساحة جديدة',
    confirmCreateSpaceBody: 'سيتمّ إنشاء مساحة Google Chat جديدة باسم "{target}". هل تريد المتابعة؟',
    confirmDeleteSpaceTitle: 'تأكيد حذف المساحة نهائياً',
    confirmDeleteSpaceBody:
      'هل أنت متأكّد من حذف المساحة "{target}" وكلّ محتوياتها؟ لا يمكن التراجع عن هذا الإجراء.',
    confirmReactionTitle: 'تأكيد إضافة تفاعل',
    confirmReactionBody: 'سيتمّ إضافة التفاعل "{target}" على هذه الرسالة في Google Chat.',
    dmLabel: 'رسالة مباشرة',
    groupChatLabel: 'مجموعة',
    spaceLabel: 'مساحة',
    executingAction: 'جارٍ التنفيذ…',
    suggestRepliesButton: 'اقتراح وتبديل الردود',
    generatingDrafts: 'جارٍ إعداد بدائل الردّ…',
    rerollDraftsButton: 'بدائل أخرى',
    draftSwitcherLabel: 'بدائل الردّ',
    draftLangLabel: 'لغة الردّ',
    youLabel: 'أنت',
    noMessagesHint: 'جميع الرسائل تُجلب مباشرةً من Google Chat ويُطلب تأكيدك قبل أي إرسال.',
  },
  en: {
    title: 'Google Chat',
    subtitle: 'Browse real Google Chat spaces in a Chai-style view, switch reply drafts, and send with permission.',
    connectTitle: 'Connect Google Chat',
    connectBody:
      'Connect to view your real spaces and DMs, read messages and members, cycle reply drafts, send messages and reactions, and create spaces.',
    prereqHeading: 'Google Chat API requirements:',
    prereqWorkspace:
      'A Business or Enterprise Google Workspace account with Google Chat enabled (personal @gmail.com accounts do not work).',
    prereqConfig:
      'Set up the Google Chat app (App name, Avatar URL, Description) on Google Chat API > Configuration in Google Cloud Console.',
    openConsoleLink: 'Open Google Chat setup in Cloud Console',
    signInButton: 'Sign in with Google',
    signingIn: 'Connecting…',
    reconnectButton: 'Reconnect Google Chat',
    disconnectButton: 'Disconnect',
    spacesHeading: 'Spaces & Chats',
    searchSpacesPlaceholder: 'Search spaces…',
    newSpaceButton: 'New space',
    newSpaceNameLabel: 'Space name',
    newSpaceNamePlaceholder: 'e.g. Team Lounge',
    newSpaceDescLabel: 'Description (optional)',
    newSpaceDescPlaceholder: 'What this space is for…',
    quickTemplatesLabel: 'Quick ideas:',
    spaceThemeLabel: 'Space look & backdrop (saved locally)',
    toggleBackdropLabel: 'Toggle backdrop',
    createSpaceSubmit: 'Create space',
    refreshButton: 'Refresh',
    noSpacesTitle: 'No spaces found',
    noSpacesBody: 'Your Google Workspace account has no accessible spaces yet. Create one to start!',
    selectSpacePrompt: 'Pick a space to view live Google Chat messages.',
    noMessagesTitle: 'No messages yet',
    noMessagesBody: 'This space is quiet so far. Write a message or craft reply ideas below.',
    membersButton: 'Members',
    membersHeading: 'Space members',
    noMembersFound: 'No members found for this space.',
    deleteSpaceButton: 'Delete space',
    composerPlaceholder: 'Write a message or tap "Reply Ideas" to switch drafts…',
    sendButton: 'Send',
    editButton: 'Edit',
    deleteButton: 'Delete',
    saveButton: 'Save',
    cancelButton: 'Cancel',
    confirmButton: 'Confirm',
    retryButton: 'Try again',
    notConfiguredHeading: 'Google Chat app is not set up yet',
    authExpiredNote: 'Session expired or missing permission. Please sign in again.',
    confirmSendTitle: 'Send message to Google Chat?',
    confirmSendBody: 'This will post your message to "{target}". Ready to send?',
    confirmEditTitle: 'Update Google Chat message?',
    confirmEditBody: 'This will change your message in "{target}" to:',
    confirmDeleteMsgTitle: 'Delete message permanently?',
    confirmDeleteMsgBody: 'Delete this message from "{target}"? You cannot undo this.',
    confirmCreateSpaceTitle: 'Create Google Chat space?',
    confirmCreateSpaceBody: 'Create a new Google Chat space named "{target}"?',
    confirmDeleteSpaceTitle: 'Delete Google Chat space?',
    confirmDeleteSpaceBody: 'Delete "{target}" and its history? You cannot undo this.',
    confirmReactionTitle: 'Add reaction?',
    confirmReactionBody: 'Add "{target}" reaction to this message?',
    dmLabel: 'Direct Message',
    groupChatLabel: 'Group Chat',
    spaceLabel: 'Space',
    executingAction: 'Working…',
    suggestRepliesButton: 'Reply Ideas',
    generatingDrafts: 'Making reply options…',
    rerollDraftsButton: 'More',
    draftSwitcherLabel: 'Reply options',
    draftLangLabel: 'Reply language',
    youLabel: 'You',
    noMessagesHint: 'Live Google Chat messages. We always ask before sending or editing.',
  },
  fr: {
    title: 'Google Chat',
    subtitle: 'Espaces Google Chat façon Chai avec aperçu visuel et choix de réponses avant envoi.',
    connectTitle: 'Connecter Google Chat',
    connectBody:
      'Affichez vos espaces et messages directs, lisez les membres, testez des variantes de réponse et publiez avec votre accord.',
    prereqHeading: 'Prérequis de l’API Google Chat :',
    prereqWorkspace:
      'Un compte Google Workspace professionnel ou entreprise (les comptes @gmail.com personnels ne sont pas pris en charge).',
    prereqConfig:
      'Configurer l’application Google Chat dans Google Cloud Console (Google Chat API > Configuration).',
    openConsoleLink: 'Configurer Google Chat dans Cloud Console',
    signInButton: 'Sign in with Google',
    signingIn: 'Connexion…',
    reconnectButton: 'Reconnecter Google Chat',
    disconnectButton: 'Déconnecter',
    spacesHeading: 'Espaces et messages',
    searchSpacesPlaceholder: 'Rechercher un espace…',
    newSpaceButton: 'Nouvel espace',
    newSpaceNameLabel: 'Nom de l’espace',
    newSpaceNamePlaceholder: 'ex. Équipe produit',
    newSpaceDescLabel: 'Description (optionnel)',
    newSpaceDescPlaceholder: 'Objet de cet espace…',
    quickTemplatesLabel: 'Idées rapides :',
    spaceThemeLabel: 'Ambiance visuelle (locale)',
    toggleBackdropLabel: 'Afficher/masquer le fond',
    createSpaceSubmit: 'Créer',
    refreshButton: 'Actualiser',
    noSpacesTitle: 'Aucun espace trouvé',
    noSpacesBody: 'Votre compte ne contient aucun espace accessible pour le moment.',
    selectSpacePrompt: 'Sélectionnez un espace pour voir les messages.',
    noMessagesTitle: 'Aucun message',
    noMessagesBody: 'Cet espace est vide pour le moment.',
    membersButton: 'Membres',
    membersHeading: 'Membres de l’espace',
    noMembersFound: 'Aucun membre trouvé.',
    deleteSpaceButton: 'Supprimer l’espace',
    composerPlaceholder: 'Écrire un message ou proposer des réponses…',
    sendButton: 'Envoyer',
    editButton: 'Modifier',
    deleteButton: 'Supprimer',
    saveButton: 'Enregistrer',
    cancelButton: 'Annuler',
    confirmButton: 'Confirmer',
    retryButton: 'Réessayer',
    notConfiguredHeading: 'Application Google Chat non configurée',
    authExpiredNote: 'Session expirée ou autorisations manquantes. Veuillez vous reconnecter.',
    confirmSendTitle: 'Envoyer ce message sur Google Chat ?',
    confirmSendBody: 'Ce message sera publié en votre nom dans « {target} ».',
    confirmEditTitle: 'Modifier ce message ?',
    confirmEditBody: 'Votre message dans « {target} » sera mis à jour.',
    confirmDeleteMsgTitle: 'Supprimer définitivement le message ?',
    confirmDeleteMsgBody: 'Voulez-vous supprimer ce message de « {target} » ? Action irréversible.',
    confirmCreateSpaceTitle: 'Créer cet espace Google Chat ?',
    confirmCreateSpaceBody: 'Un nouvel espace nommé « {target} » sera créé.',
    confirmDeleteSpaceTitle: 'Supprimer définitivement cet espace ?',
    confirmDeleteSpaceBody: 'Voulez-vous supprimer l’espace « {target} » ? Action irréversible.',
    confirmReactionTitle: 'Ajouter une réaction ?',
    confirmReactionBody: 'Ajouter la réaction « {target} » à ce message ?',
    dmLabel: 'Message direct',
    groupChatLabel: 'Groupe',
    spaceLabel: 'Espace',
    executingAction: 'En cours…',
    suggestRepliesButton: 'Idées de réponse',
    generatingDrafts: 'Création de variantes…',
    rerollDraftsButton: 'Autres',
    draftSwitcherLabel: 'Variantes',
    draftLangLabel: 'Langue',
    youLabel: 'Vous',
    noMessagesHint: 'Messages en direct Google Chat · confirmation avant chaque envoi.',
  },
  es: {
    title: 'Google Chat',
    subtitle: 'Espacios de Google Chat al estilo Chai con fondo inmersivo y cambio de borradores.',
    connectTitle: 'Conectar Google Chat',
    connectBody:
      'Explora espacios y mensajes directos, cambia entre borradores de respuesta y envía todo con tu permiso.',
    prereqHeading: 'Requisitos de Google Chat API:',
    prereqWorkspace:
      'Una cuenta Google Workspace de empresa o educación (las cuentas @gmail.com personales no son compatibles).',
    prereqConfig:
      'Configurar la app de Google Chat en Google Cloud Console (Google Chat API > Configuration).',
    openConsoleLink: 'Configurar Google Chat en Cloud Console',
    signInButton: 'Sign in with Google',
    signingIn: 'Conectando…',
    reconnectButton: 'Reconectar Google Chat',
    disconnectButton: 'Desconectar',
    spacesHeading: 'Espacios y chats',
    searchSpacesPlaceholder: 'Buscar espacios…',
    newSpaceButton: 'Nuevo espacio',
    newSpaceNameLabel: 'Nombre del espacio',
    newSpaceNamePlaceholder: 'ej. Equipo de producto',
    newSpaceDescLabel: 'Descripción (opcional)',
    newSpaceDescPlaceholder: 'Tema del espacio…',
    quickTemplatesLabel: 'Ideas rápidas:',
    spaceThemeLabel: 'Fondo del espacio (local)',
    toggleBackdropLabel: 'Mostrar u ocultar fondo',
    createSpaceSubmit: 'Crear espacio',
    refreshButton: 'Actualizar',
    noSpacesTitle: 'Sin espacios',
    noSpacesBody: 'Tu cuenta aún no tiene espacios accesibles en Google Chat.',
    selectSpacePrompt: 'Elige un espacio para ver los mensajes en vivo.',
    noMessagesTitle: 'Aún no hay mensajes',
    noMessagesBody: 'Este espacio está vacío por ahora.',
    membersButton: 'Miembros',
    membersHeading: 'Miembros del espacio',
    noMembersFound: 'No se encontraron miembros.',
    deleteSpaceButton: 'Eliminar espacio',
    composerPlaceholder: 'Escribe un mensaje o pide opciones de respuesta…',
    sendButton: 'Enviar',
    editButton: 'Editar',
    deleteButton: 'Eliminar',
    saveButton: 'Guardar',
    cancelButton: 'Cancelar',
    confirmButton: 'Confirmar',
    retryButton: 'Reintentar',
    notConfiguredHeading: 'La app de Google Chat aún no está configurada',
    authExpiredNote: 'La sesión expiró o faltan permisos. Vuelve a iniciar sesión.',
    confirmSendTitle: '¿Enviar mensaje a Google Chat?',
    confirmSendBody: 'Se publicará este mensaje en tu nombre en "{target}".',
    confirmEditTitle: '¿Actualizar mensaje?',
    confirmEditBody: 'Se reemplazará el texto de tu mensaje en "{target}".',
    confirmDeleteMsgTitle: '¿Eliminar mensaje permanentemente?',
    confirmDeleteMsgBody: '¿Seguro que deseas eliminar este mensaje de "{target}"? No se puede deshacer.',
    confirmCreateSpaceTitle: '¿Crear nuevo espacio?',
    confirmCreateSpaceBody: 'Se creará el espacio "{target}" en Google Chat.',
    confirmDeleteSpaceTitle: '¿Eliminar espacio permanentemente?',
    confirmDeleteSpaceBody: '¿Seguro que deseas eliminar "{target}"? No se puede deshacer.',
    confirmReactionTitle: '¿Añadir reacción?',
    confirmReactionBody: '¿Añadir la reacción "{target}" a este mensaje?',
    dmLabel: 'Mensaje directo',
    groupChatLabel: 'Grupo',
    spaceLabel: 'Espacio',
    executingAction: 'Procesando…',
    suggestRepliesButton: 'Opciones de respuesta',
    generatingDrafts: 'Creando variantes…',
    rerollDraftsButton: 'Más',
    draftSwitcherLabel: 'Borradores',
    draftLangLabel: 'Idioma',
    youLabel: 'Tú',
    noMessagesHint: 'Mensajes reales de Google Chat · confirmación antes de enviar.',
  },
  ko: {
    title: 'Google Chat',
    subtitle: 'Chai 스타일 전체 화면으로 Google Chat 스페이스와 답장 초안을 전환하며 대화하세요.',
    connectTitle: 'Google Chat 연결',
    connectBody:
      '스페이스와 DM을 보고, 멤버를 확인하며, 답장 초안을 스와이프해 고른 뒤 승인을 거쳐 전송할 수 있습니다.',
    prereqHeading: 'Google Chat API 사전 요구 사항:',
    prereqWorkspace:
      'Google Chat 액세스가 있는 Business 또는 Enterprise Google Workspace 계정이 필요합니다(개인 @gmail.com 계정은 지원되지 않음).',
    prereqConfig:
      'Google Cloud Console의 Google Chat API > 구성 페이지에서 Google Chat 앱 정보를 설정해야 합니다.',
    openConsoleLink: 'Cloud Console에서 Google Chat 설정 열기',
    signInButton: 'Sign in with Google',
    signingIn: '연결 중…',
    reconnectButton: 'Google Chat 다시 연결',
    disconnectButton: '연결 해제',
    spacesHeading: '스페이스 및 대화',
    searchSpacesPlaceholder: '스페이스 검색…',
    newSpaceButton: '새 스페이스',
    newSpaceNameLabel: '스페이스 이름',
    newSpaceNamePlaceholder: '예: 제품 팀',
    newSpaceDescLabel: '설명 (선택 사항)',
    newSpaceDescPlaceholder: '스페이스 주제…',
    quickTemplatesLabel: '빠른 추천:',
    spaceThemeLabel: '스페이스 배경 테마 (로컬 저장)',
    toggleBackdropLabel: '배경 켜기/끄기',
    createSpaceSubmit: '스페이스 만들기',
    refreshButton: '새로고침',
    noSpacesTitle: '스페이스가 없습니다',
    noSpacesBody: '이 계정에 접근 가능한 Google Chat 스페이스가 없습니다.',
    selectSpacePrompt: '메시지를 보려면 스페이스를 선택하세요.',
    noMessagesTitle: '메시지가 없습니다',
    noMessagesBody: '이 스페이스에는 아직 메시지가 없습니다.',
    membersButton: '멤버',
    membersHeading: '스페이스 멤버',
    noMembersFound: '표시할 멤버가 없습니다.',
    deleteSpaceButton: '스페이스 삭제',
    composerPlaceholder: '메시지를 입력하거나 답장 추천을 받아보세요…',
    sendButton: '전송',
    editButton: '수정',
    deleteButton: '삭제',
    saveButton: '저장',
    cancelButton: '취소',
    confirmButton: '확인',
    retryButton: '다시 시도',
    notConfiguredHeading: 'Google Chat 앱이 아직 구성되지 않았습니다',
    authExpiredNote: '세션이 만료되었거나 권한이 부족합니다. 다시 로그인해 주세요.',
    confirmSendTitle: 'Google Chat에 메시지를 보낼까요?',
    confirmSendBody: '"{target}" 스페이스에 아래 메시지를 게시합니다.',
    confirmEditTitle: '메시지를 수정할까요?',
    confirmEditBody: '"{target}" 스페이스의 메시지 내용을 수정합니다.',
    confirmDeleteMsgTitle: '메시지를 영구 삭제할까요?',
    confirmDeleteMsgBody: '"{target}"에서 이 메시지를 삭제하시겠습니까? 되돌릴 수 없습니다.',
    confirmCreateSpaceTitle: '새 스페이스를 만들까요?',
    confirmCreateSpaceBody: '"{target}" 이름의 Google Chat 스페이스를 만듭니다.',
    confirmDeleteSpaceTitle: '스페이스를 영구 삭제할까요?',
    confirmDeleteSpaceBody: '"{target}" 스페이스를 삭제하시겠습니까? 되돌릴 수 없습니다.',
    confirmReactionTitle: '반응을 추가할까요?',
    confirmReactionBody: '이 메시지에 "{target}" 반응을 추가하시겠습니까?',
    dmLabel: '다이렉트 메시지',
    groupChatLabel: '그룹 채팅',
    spaceLabel: '스페이스',
    executingAction: '처리 중…',
    suggestRepliesButton: '답장 추천',
    generatingDrafts: '답장 후보 생성 중…',
    rerollDraftsButton: '다른 후보',
    draftSwitcherLabel: '답장 후보',
    draftLangLabel: '언어',
    youLabel: '나',
    noMessagesHint: '실시간 Google Chat 메시지 · 전송 전 항상 확인합니다.',
  },
  ja: {
    title: 'Google Chat',
    subtitle: 'Chai 風の没入感で Google Chat を閲覧し、返信案を切り替えてから安全に送信できます。',
    connectTitle: 'Google Chat を連携',
    connectBody:
      '連携すると、スペースやDMの表示、メンバー確認、返信案の切り替え、承認後の送信・作成が可能になります。',
    prereqHeading: 'Google Chat API の前提条件:',
    prereqWorkspace:
      'Google Chat が有効な Business / Enterprise の Google Workspace アカウントが必要です（個人の @gmail.com アカウントは非対応です）。',
    prereqConfig:
      'Google Cloud Console の「Google Chat API > 構成」ページで Chat アプリを設定する必要があります。',
    openConsoleLink: 'Cloud Console で Google Chat を設定',
    signInButton: 'Sign in with Google',
    signingIn: '接続中…',
    reconnectButton: 'Google Chat を再連携',
    disconnectButton: '連携解除',
    spacesHeading: 'スペース・チャット',
    searchSpacesPlaceholder: 'スペースを検索…',
    newSpaceButton: '新規スペース',
    newSpaceNameLabel: 'スペース名',
    newSpaceNamePlaceholder: '例：プロジェクト連絡',
    newSpaceDescLabel: '説明（任意）',
    newSpaceDescPlaceholder: 'スペースの目的…',
    quickTemplatesLabel: 'クイック候補:',
    spaceThemeLabel: '背景テーマ（ローカル保存）',
    toggleBackdropLabel: '背景表示切替',
    createSpaceSubmit: '作成する',
    refreshButton: '更新',
    noSpacesTitle: 'スペースが見つかりません',
    noSpacesBody: 'アクセス可能な Google Chat スペースがまだありません。',
    selectSpacePrompt: 'メッセージを表示するスペースを選択してください。',
    noMessagesTitle: 'メッセージはまだありません',
    noMessagesBody: 'このスペースにはまだメッセージがありません。',
    membersButton: 'メンバー',
    membersHeading: 'スペースのメンバー',
    noMembersFound: 'メンバーが見つかりませんでした。',
    deleteSpaceButton: 'スペースを削除',
    composerPlaceholder: 'メッセージを入力、または返信案を提案…',
    sendButton: '送信',
    editButton: '編集',
    deleteButton: '削除',
    saveButton: '保存',
    cancelButton: 'キャンセル',
    confirmButton: '確認して実行',
    retryButton: '再試行',
    notConfiguredHeading: 'Google Chat アプリが未設定です',
    authExpiredNote: '認証の有効期限が切れているか権限が不足しています。再ログインしてください。',
    confirmSendTitle: 'Google Chat に送信しますか？',
    confirmSendBody: '「{target}」にあなたのアカウントで以下のメッセージを投稿します。',
    confirmEditTitle: 'メッセージを更新しますか？',
    confirmEditBody: '「{target}」のメッセージ内容を書き換えます。',
    confirmDeleteMsgTitle: 'メッセージを完全に削除しますか？',
    confirmDeleteMsgBody: '「{target}」からこのメッセージを削除しますか？元に戻せません。',
    confirmCreateSpaceTitle: 'スペースを作成しますか？',
    confirmCreateSpaceBody: '「{target}」という新しいスペースを作成します。',
    confirmDeleteSpaceTitle: 'スペースを完全に削除しますか？',
    confirmDeleteSpaceBody: '「{target}」を削除しますか？元に戻せません。',
    confirmReactionTitle: 'リアクションを追加しますか？',
    confirmReactionBody: 'このメッセージに「{target}」を追加しますか？',
    dmLabel: 'ダイレクトメッセージ',
    groupChatLabel: 'グループ',
    spaceLabel: 'スペース',
    executingAction: '送信中…',
    suggestRepliesButton: '返信案を提案',
    generatingDrafts: '返信案を作成中…',
    rerollDraftsButton: '別の案',
    draftSwitcherLabel: '返信候補',
    draftLangLabel: '言語',
    youLabel: 'あなた',
    noMessagesHint: '実際の Google Chat メッセージ · 送信前に必ず確認します。',
  },
  zh: {
    title: 'Google Chat',
    subtitle: '以 Chai 全屏沉浸方式浏览真实的 Google Chat 聊天室，支持切换回复草稿并确认发送。',
    connectTitle: '连接 Google Chat',
    connectBody:
      '连接后可查看您的聊天室和私信、浏览消息与成员、切换多版回复草稿，并经您确认后发送消息与新建聊天室。',
    prereqHeading: 'Google Chat API 使用前提：',
    prereqWorkspace:
      '需要支持 Google Chat 的商业版或企业版 Google Workspace 账号（个人 @gmail.com 账号暂不支持）。',
    prereqConfig:
      '需在 Google Cloud Console 的「Google Chat API > Configuration」页面完成 Chat 应用配置。',
    openConsoleLink: '前往 Cloud Console 配置 Google Chat',
    signInButton: 'Sign in with Google',
    signingIn: '连接中…',
    reconnectButton: '重新连接 Google Chat',
    disconnectButton: '断开连接',
    spacesHeading: '聊天室与私信',
    searchSpacesPlaceholder: '筛选聊天室…',
    newSpaceButton: '新建聊天室',
    newSpaceNameLabel: '聊天室名称',
    newSpaceNamePlaceholder: '例如：产品研发群',
    newSpaceDescLabel: '简介（可选）',
    newSpaceDescPlaceholder: '该聊天室的用途…',
    quickTemplatesLabel: '快速模板：',
    spaceThemeLabel: '聊天室视觉背景（仅本地保存）',
    toggleBackdropLabel: '切换背景',
    createSpaceSubmit: '创建',
    refreshButton: '刷新',
    noSpacesTitle: '暂无聊天室',
    noSpacesBody: '当前账号下还没有可访问的 Google Chat 聊天室。',
    selectSpacePrompt: '请选择聊天室以查看实时消息。',
    noMessagesTitle: '暂无消息',
    noMessagesBody: '该聊天室还没有任何消息。',
    membersButton: '成员',
    membersHeading: '聊天室成员',
    noMembersFound: '未获取到成员信息。',
    deleteSpaceButton: '删除聊天室',
    composerPlaceholder: '输入消息，或点击“回复建议”切换不同草稿…',
    sendButton: '发送',
    editButton: '编辑',
    deleteButton: '删除',
    saveButton: '保存',
    cancelButton: '取消',
    confirmButton: '确认执行',
    retryButton: '重试',
    notConfiguredHeading: 'Google Chat 应用尚未配置',
    authExpiredNote: '授权已过期或权限不足，请重新连接。',
    confirmSendTitle: '确认发送消息到 Google Chat？',
    confirmSendBody: '将以您的名义在「{target}」发布以下消息：',
    confirmEditTitle: '确认修改消息？',
    confirmEditBody: '将更新「{target}」中的消息内容：',
    confirmDeleteMsgTitle: '确认永久删除该消息？',
    confirmDeleteMsgBody: '确定要从「{target}」删除这条消息吗？此操作无法撤销。',
    confirmCreateSpaceTitle: '确认新建聊天室？',
    confirmCreateSpaceBody: '将创建名为「{target}」的 Google Chat 聊天室。',
    confirmDeleteSpaceTitle: '确认永久删除该聊天室？',
    confirmDeleteSpaceBody: '确定要删除聊天室「{target}」吗？此操作无法撤销。',
    confirmReactionTitle: '确认添加表情回应？',
    confirmReactionBody: '确定要为这条消息添加「{target}」回应吗？',
    dmLabel: '私信',
    groupChatLabel: '群聊',
    spaceLabel: '聊天室',
    executingAction: '处理中…',
    suggestRepliesButton: '生成回复草稿',
    generatingDrafts: '正在生成多种回复…',
    rerollDraftsButton: '换一批',
    draftSwitcherLabel: '回复方案',
    draftLangLabel: '回复语言',
    youLabel: '我',
    noMessagesHint: '实时 Google Chat 消息 · 发送前都会弹窗确认。',
  },
};

const QUICK_SPACE_TEMPLATES: Record<
  SupportedLanguage,
  Array<{ name: string; desc: string }>
> = {
  ar: [
    { name: 'غرفة الأفكار الإبداعية', desc: 'مناقشة المشاريع والأفكار اليومية بوضوح' },
    { name: 'فريق العمل السريع', desc: 'متابعة المهام والتحديثات المباشرة' },
    { name: 'مساحة القراءة والترجمة', desc: 'تبادل النصوص والصياغات المتعدّدة اللغات' },
  ],
  en: [
    { name: 'Creative Lounge', desc: 'Share daily ideas and updates clearly' },
    { name: 'Quick Team Sync', desc: 'Fast daily check-ins and next steps' },
    { name: 'Writing & Reading Room', desc: 'Share notes and short stories together' },
  ],
  fr: [
    { name: 'Salon Créatif', desc: 'Partager des idées chaque jour' },
    { name: 'Point Équipe', desc: 'Suivi rapide des tâches' },
  ],
  es: [
    { name: 'Sala Creativa', desc: 'Ideas y notas del día a día' },
    { name: 'Equipo Rápido', desc: 'Actualizaciones rápidas del proyecto' },
  ],
  ko: [
    { name: '아이디어 라운지', desc: '가볍게 아이디어를 나누는 공간' },
    { name: '빠른 팀 싱크', desc: '진행 상황 공유 및 피드백' },
  ],
  ja: [
    { name: 'アイデア部屋', desc: '日々の企画やアイデアを共有' },
    { name: 'クイック連絡', desc: '進捗や相談をスムーズに確認' },
  ],
  zh: [
    { name: '创意交流室', desc: '清晰分享日常想法与灵感' },
    { name: '高效协作群', desc: '快速同步任务与最新进展' },
  ],
};

interface SpaceVisualTheme {
  portraitUrl: string;
  accentColor: string;
  backdropOn: boolean;
}

const SPACE_ACCENT_SWATCHES = ['#3D5A80', '#1E3A5F', '#065F46', '#B91C1C', '#7C3AED', '#DB2777'];
const THEME_STORAGE_KEY = 'novera_gchat_themes_v1';
const QUICK_REACTIONS = ['👍', '❤️', '😂', '🎉'];

function hashSpaceIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function loadSavedThemes(): Record<string, SpaceVisualTheme> {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, SpaceVisualTheme>) : {};
  } catch {
    return {};
  }
}

type PendingConfirmation =
  | { kind: 'sendMessage'; spaceName: string; spaceTitle: string; text: string }
  | { kind: 'editMessage'; messageName: string; spaceTitle: string; text: string }
  | { kind: 'deleteMessage'; messageName: string; spaceTitle: string; preview: string }
  | {
      kind: 'createSpace';
      displayName: string;
      description: string;
      theme?: SpaceVisualTheme;
    }
  | { kind: 'deleteSpace'; spaceName: string; spaceTitle: string }
  | { kind: 'addReaction'; messageName: string; emoji: string };

interface GoogleChatViewProps {
  uiLanguage: SupportedLanguage;
  user: FirebaseUser | null;
  accessToken: string | null;
  onTokenChange: (token: string | null, user?: FirebaseUser) => void;
}

export function GoogleChatView({
  uiLanguage,
  user,
  accessToken,
  onTokenChange,
}: GoogleChatViewProps) {
  const s = CHAT_STRINGS[uiLanguage];
  const meta = getLanguageMeta(uiLanguage);

  const [isConnecting, setIsConnecting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [spaces, setSpaces] = useState<GoogleChatSpace[]>([]);
  const [loadingSpaces, setLoadingSpaces] = useState(false);
  const [spacesError, setSpacesError] = useState<GoogleChatApiError | Error | null>(null);
  const [spaceQuery, setSpaceQuery] = useState('');
  const [selectedSpaceName, setSelectedSpaceName] = useState<string | null>(null);
  const [mobileSpacesOpen, setMobileSpacesOpen] = useState(false);

  const [messages, setMessages] = useState<GoogleChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messagesError, setMessagesError] = useState<GoogleChatApiError | Error | null>(null);

  const [members, setMembers] = useState<GoogleChatMembership[]>([]);
  const [showMembers, setShowMembers] = useState(false);
  const [loadingMembers, setLoadingMembers] = useState(false);

  const [spaceThemes, setSpaceThemes] = useState<Record<string, SpaceVisualTheme>>(() =>
    loadSavedThemes()
  );
  const [showThemePicker, setShowThemePicker] = useState(false);

  const [composerText, setComposerText] = useState('');
  const [editingMessageName, setEditingMessageName] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  // Chai-style Draft / Reply Alternative Switcher (< 1 / N >)
  const [draftVariants, setDraftVariants] = useState<string[]>([]);
  const [draftVariantIdx, setDraftVariantIdx] = useState(0);
  const [draftLang, setDraftLang] = useState<SupportedLanguage>(uiLanguage);
  const [generatingDrafts, setGeneratingDrafts] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);

  const [showCreateSpaceModal, setShowCreateSpaceModal] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [newSpaceDesc, setNewSpaceDesc] = useState('');
  const [newSpacePortrait, setNewSpacePortrait] = useState(PRESET_PORTRAITS[0].url);
  const [newSpaceAccent, setNewSpaceAccent] = useState(SPACE_ACCENT_SWATCHES[0]);

  const [pendingAction, setPendingAction] = useState<PendingConfirmation | null>(null);
  const [isExecutingAction, setIsExecutingAction] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const streamEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraftLang(uiLanguage);
  }, [uiLanguage]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(spaceThemes));
    } catch {
      // ignore storage errors
    }
  }, [spaceThemes]);

  const selectedSpace = useMemo(
    () => spaces.find((sp) => sp.name === selectedSpaceName) ?? null,
    [spaces, selectedSpaceName]
  );

  function getSpaceTheme(spaceName: string): SpaceVisualTheme {
    if (spaceThemes[spaceName]) return spaceThemes[spaceName];
    const h = hashSpaceIndex(spaceName);
    return {
      portraitUrl: PRESET_PORTRAITS[h % PRESET_PORTRAITS.length].url,
      accentColor: SPACE_ACCENT_SWATCHES[h % SPACE_ACCENT_SWATCHES.length],
      backdropOn: true,
    };
  }

  const activeTheme = useMemo(
    () => (selectedSpace ? getSpaceTheme(selectedSpace.name) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedSpace?.name, spaceThemes]
  );

  const filteredSpaces = useMemo(() => {
    const q = spaceQuery.trim().toLowerCase();
    if (!q) return spaces;
    return spaces.filter((sp) => {
      const label = (sp.displayName || sp.name).toLowerCase();
      return label.includes(q);
    });
  }, [spaces, spaceQuery]);

  function getSpaceTitle(sp: GoogleChatSpace): string {
    if (sp.displayName) return sp.displayName;
    if (sp.spaceType === 'DIRECT_MESSAGE' || sp.type === 'DM') return s.dmLabel;
    return sp.name.replace('spaces/', '');
  }

  function getSpaceTypeLabel(sp: GoogleChatSpace): string {
    if (sp.spaceType === 'DIRECT_MESSAGE' || sp.type === 'DM') return s.dmLabel;
    if (sp.spaceType === 'GROUP_CHAT') return s.groupChatLabel;
    return s.spaceLabel;
  }

  function isOwnMessage(msg: GoogleChatMessage): boolean {
    if (!msg.sender) return false;
    if (msg.sender.name === 'users/me') return true;
    const senderDisplay = (msg.sender.displayName || '').trim().toLowerCase();
    const myDisplay = (user?.displayName || '').trim().toLowerCase();
    const myEmailPrefix = (user?.email?.split('@')[0] || '').trim().toLowerCase();
    if (senderDisplay && myDisplay && senderDisplay === myDisplay) return true;
    if (senderDisplay && myEmailPrefix && senderDisplay === myEmailPrefix) return true;
    return false;
  }

  const fetchSpaces = useCallback(async () => {
    if (!accessToken) return;
    setLoadingSpaces(true);
    setSpacesError(null);
    try {
      const list = await listGoogleChatSpaces(accessToken);
      setSpaces(list);
      setSelectedSpaceName((prev) => {
        if (prev && list.some((sp) => sp.name === prev)) return prev;
        return list[0]?.name ?? null;
      });
    } catch (err) {
      const apiErr = err instanceof GoogleChatApiError ? err : new Error(String(err));
      setSpacesError(apiErr);
    } finally {
      setLoadingSpaces(false);
    }
  }, [accessToken]);

  const fetchMessages = useCallback(
    async (spaceName: string) => {
      if (!accessToken) return;
      setLoadingMessages(true);
      setMessagesError(null);
      try {
        const list = await listGoogleChatMessages(accessToken, spaceName);
        setMessages(list);
      } catch (err) {
        const apiErr = err instanceof GoogleChatApiError ? err : new Error(String(err));
        setMessagesError(apiErr);
      } finally {
        setLoadingMessages(false);
      }
    },
    [accessToken]
  );

  const fetchMembers = useCallback(
    async (spaceName: string) => {
      if (!accessToken) return;
      setLoadingMembers(true);
      try {
        const list = await listGoogleChatMemberships(accessToken, spaceName);
        setMembers(list);
      } catch {
        setMembers([]);
      } finally {
        setLoadingMembers(false);
      }
    },
    [accessToken]
  );

  useEffect(() => {
    if (accessToken) {
      fetchSpaces();
    } else {
      setSpaces([]);
      setMessages([]);
      setMembers([]);
      setSelectedSpaceName(null);
    }
  }, [accessToken, fetchSpaces]);

  useEffect(() => {
    if (accessToken && selectedSpaceName) {
      fetchMessages(selectedSpaceName);
      setShowMembers(false);
      setShowThemePicker(false);
      setMembers([]);
      setDraftVariants([]);
      setDraftError(null);
    }
  }, [accessToken, selectedSpaceName, fetchMessages]);

  useEffect(() => {
    streamEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, selectedSpaceName]);

  async function handleConnect() {
    setIsConnecting(true);
    setAuthError(null);
    try {
      const res = await connectGoogleChat();
      if (res) {
        onTokenChange(res.accessToken, res.user);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : s.authExpiredNote);
    } finally {
      setIsConnecting(false);
    }
  }

  function handleDisconnect() {
    clearGoogleChatAccessToken();
    onTokenChange(null);
    setSpaces([]);
    setMessages([]);
    setSpacesError(null);
    setMessagesError(null);
    setDraftVariants([]);
  }

  async function handleGenerateReplyVariants() {
    if (!selectedSpace || generatingDrafts) return;
    setGeneratingDrafts(true);
    setDraftError(null);
    try {
      const res = await fetch('/api/chat-drafts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spaceTitle: getSpaceTitle(selectedSpace),
          targetLanguage: draftLang,
          seedDraft: composerText.trim(),
          recentMessages: messages.slice(-10).map((m) => ({
            sender: m.sender?.displayName || m.sender?.name || 'Member',
            text: m.text || m.formattedText || '',
          })),
        }),
      });
      const data = (await res.json()) as { drafts?: string[]; error?: string };
      if (!res.ok || !Array.isArray(data.drafts) || data.drafts.length === 0) {
        throw new Error(data.error || 'Could not create reply options.');
      }
      setDraftVariants(data.drafts);
      setDraftVariantIdx(0);
      setComposerText(data.drafts[0]);
    } catch (err) {
      setDraftError(err instanceof Error ? err.message : 'Error');
    } finally {
      setGeneratingDrafts(false);
    }
  }

  function handleStepVariant(delta: number) {
    if (draftVariants.length === 0) return;
    const nextIdx = (draftVariantIdx + delta + draftVariants.length) % draftVariants.length;
    setDraftVariantIdx(nextIdx);
    setComposerText(draftVariants[nextIdx]);
  }

  function updateSelectedSpaceTheme(patch: Partial<SpaceVisualTheme>) {
    if (!selectedSpace) return;
    const curr = getSpaceTheme(selectedSpace.name);
    setSpaceThemes((prev) => ({
      ...prev,
      [selectedSpace.name]: { ...curr, ...patch },
    }));
  }

  async function executePendingAction() {
    if (!pendingAction || !accessToken) return;
    setIsExecutingAction(true);
    setActionError(null);
    try {
      switch (pendingAction.kind) {
        case 'sendMessage': {
          await sendGoogleChatMessage(accessToken, pendingAction.spaceName, pendingAction.text);
          setComposerText('');
          setDraftVariants([]);
          await fetchMessages(pendingAction.spaceName);
          break;
        }
        case 'editMessage': {
          await updateGoogleChatMessage(
            accessToken,
            pendingAction.messageName,
            pendingAction.text
          );
          setEditingMessageName(null);
          setEditingText('');
          if (selectedSpaceName) await fetchMessages(selectedSpaceName);
          break;
        }
        case 'deleteMessage': {
          await deleteGoogleChatMessage(accessToken, pendingAction.messageName);
          if (selectedSpaceName) await fetchMessages(selectedSpaceName);
          break;
        }
        case 'createSpace': {
          const created = await createGoogleChatSpace(
            accessToken,
            pendingAction.displayName,
            pendingAction.description
          );
          const createdTheme = pendingAction.theme;
          setShowCreateSpaceModal(false);
          setNewSpaceName('');
          setNewSpaceDesc('');
          if (created.name && createdTheme) {
            setSpaceThemes((prev) => ({ ...prev, [created.name]: createdTheme }));
          }
          await fetchSpaces();
          if (created.name) {
            setSelectedSpaceName(created.name);
            setMobileSpacesOpen(false);
          }
          break;
        }
        case 'deleteSpace': {
          await deleteGoogleChatSpace(accessToken, pendingAction.spaceName);
          setSelectedSpaceName(null);
          setMessages([]);
          await fetchSpaces();
          break;
        }
        case 'addReaction': {
          await addGoogleChatReaction(
            accessToken,
            pendingAction.messageName,
            pendingAction.emoji
          );
          if (selectedSpaceName) await fetchMessages(selectedSpaceName);
          break;
        }
      }
      setPendingAction(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : s.authExpiredNote;
      setActionError(msg);
      if (err instanceof GoogleChatApiError && err.isAuthError) {
        onTokenChange(null);
      }
    } finally {
      setIsExecutingAction(false);
    }
  }

  function renderOfficialGoogleSignInButton(label: string, onClick: () => void) {
    return (
      <button
        type="button"
        disabled={isConnecting}
        onClick={onClick}
        className="gsi-material-button inline-flex min-h-[44px] items-center justify-center rounded-[4px] border border-[#747775] bg-white px-4 text-sm font-medium text-[#1F1F1F] shadow-sm transition-colors hover:bg-[#F2F2F2] active:bg-[#E8E8E8] disabled:opacity-60"
      >
        <div className="gsi-material-button-content-wrapper flex items-center gap-2.5">
          <div className="gsi-material-button-icon h-[18px] w-[18px] shrink-0">
            <svg
              version="1.1"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 48 48"
              style={{ display: 'block' }}
            >
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
              <path fill="none" d="M0 0h48v48H0z" />
            </svg>
          </div>
          <span className="gsi-material-button-contents whitespace-nowrap">
            {isConnecting ? s.signingIn : label}
          </span>
        </div>
      </button>
    );
  }

  function renderApiErrorBanner(err: GoogleChatApiError | Error, onRetry: () => void) {
    const is404 = err instanceof GoogleChatApiError && err.isNotConfigured404;
    const isAuth = err instanceof GoogleChatApiError && err.isAuthError;

    return (
      <div className="rounded-2xl border border-amber-500/35 bg-amber-950/45 p-4 text-xs leading-relaxed text-amber-100 backdrop-blur-md">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="font-semibold text-white">
              {is404 ? s.notConfiguredHeading : isAuth ? s.authExpiredNote : s.title}
            </div>
            <p className="break-words text-amber-100/90">{err.message}</p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {is404 ? (
                <a
                  href={GOOGLE_CHAT_CONFIG_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-[#0C0D10] transition-opacity hover:opacity-90"
                >
                  <span>{s.openConsoleLink}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : null}
              {isAuth ? (
                renderOfficialGoogleSignInButton(s.reconnectButton, handleConnect)
              ) : (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/20"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>{s.retryButton}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Signed-out / unconnected state — NEVER populate fake/seeded Workspace data
  if (!accessToken) {
    return (
      <div className="mx-auto flex min-h-[calc(100dvh-118px)] max-w-3xl items-center justify-center px-4 py-8 pb-24">
        <div className="w-full rounded-3xl border border-purple-500/25 bg-[#100C1C] p-5 shadow-2xl sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-purple-400/35 bg-purple-500/15 text-purple-300">
              <MessageSquare className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg font-semibold text-white sm:text-xl">{s.connectTitle}</h1>
              <p className="mt-1.5 text-sm leading-relaxed text-[#B4AED0]">{s.connectBody}</p>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-purple-500/20 bg-[#07060B] p-4 text-xs leading-relaxed text-[#D7D2EE]">
            <div className="mb-2 flex items-center gap-2 font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>{s.prereqHeading}</span>
            </div>
            <ul className="list-disc space-y-2 ps-5 text-[#A1A1AA]">
              <li>{s.prereqWorkspace}</li>
              <li>
                <span>{s.prereqConfig}</span>{' '}
                <a
                  href={GOOGLE_CHAT_CONFIG_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-emerald-300 underline hover:text-emerald-200"
                >
                  <span>
                    {s.openConsoleLink} ({GOOGLE_CLOUD_PROJECT_ID})
                  </span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>

          {authError ? (
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-950/40 px-4 py-3 text-xs text-red-200">
              {authError}
            </div>
          ) : null}

          <div className="mt-6 flex flex-col items-stretch justify-between gap-4 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center">
            {user?.email ? (
              <span className="truncate text-xs text-[#9CA3AF]">{user.email}</span>
            ) : (
              <span className="text-xs text-[#71717A]">{s.subtitle}</span>
            )}
            <div className="flex justify-end">
              {renderOfficialGoogleSignInButton(s.signInButton, handleConnect)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const spacesSidebarBody = (
    <div className="flex h-full flex-col bg-[#0E0A18]">
      <div className="flex items-center justify-between gap-2 border-b border-purple-500/20 px-4 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-white">{s.spacesHeading}</h2>
          {user?.email ? (
            <p className="truncate text-[11px] text-[#9CA3AF]">{user.email}</p>
          ) : null}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={fetchSpaces}
            disabled={loadingSpaces}
            title={s.refreshButton}
            aria-label={s.refreshButton}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#D4D4D8] hover:bg-white/[0.1] hover:text-white disabled:opacity-40"
          >
            <RefreshCw className={`h-4 w-4 ${loadingSpaces ? 'animate-spin' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setShowCreateSpaceModal(true)}
            title={s.newSpaceButton}
            aria-label={s.newSpaceButton}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-white text-[#0C0D10] hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMobileSpacesOpen(false)}
            aria-label={s.cancelButton}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#9CA3AF] hover:bg-white/10 hover:text-white md:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filter Spaces */}
      <div className="border-b border-white/[0.06] px-3 py-2.5">
        <div className="flex min-h-[40px] items-center gap-2 rounded-xl border border-white/10 bg-[#0C0D10] px-3">
          <Search className="h-3.5 w-3.5 text-[#71717A] shrink-0" />
          <input
            type="search"
            dir="auto"
            value={spaceQuery}
            onChange={(e) => setSpaceQuery(e.target.value)}
            placeholder={s.searchSpacesPlaceholder}
            className="w-full bg-transparent text-xs text-white placeholder:text-[#71717A] outline-none"
          />
        </div>
      </div>

      {/* Spaces List */}
      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        {loadingSpaces ? (
          <div className="space-y-2 p-2">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="h-14 animate-pulse rounded-xl bg-white/[0.05]" />
            ))}
          </div>
        ) : spacesError ? (
          <div className="p-2">{renderApiErrorBanner(spacesError, fetchSpaces)}</div>
        ) : filteredSpaces.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-xs font-medium text-white">{s.noSpacesTitle}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#9CA3AF]">{s.noSpacesBody}</p>
            <button
              type="button"
              onClick={() => setShowCreateSpaceModal(true)}
              className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-semibold text-[#0C0D10]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{s.newSpaceButton}</span>
            </button>
          </div>
        ) : (
          filteredSpaces.map((sp) => {
            const active = sp.name === selectedSpaceName;
            const title = getSpaceTitle(sp);
            const th = getSpaceTheme(sp.name);
            return (
              <button
                key={sp.name}
                type="button"
                onClick={() => {
                  setSelectedSpaceName(sp.name);
                  setMobileSpacesOpen(false);
                }}
                className={`flex min-h-[54px] w-full items-center gap-3 rounded-xl px-3 py-2 text-start transition-colors ${
                  active
                    ? 'bg-white/12 text-white ring-1 ring-white/15'
                    : 'text-[#D4D4D8] hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                <div
                  className="relative h-9 w-9 shrink-0 overflow-hidden rounded-xl border border-white/15"
                  style={{ backgroundColor: th.accentColor }}
                >
                  <img
                    src={th.portraitUrl}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover object-top opacity-85"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-semibold">{title}</div>
                  <div className="truncate text-[10.5px] text-[#9CA3AF]">
                    {getSpaceTypeLabel(sp)}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>

      <div className="border-t border-white/[0.08] p-3">
        <button
          type="button"
          onClick={handleDisconnect}
          className="min-h-[44px] w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-[#D4D4D8] hover:bg-white/[0.09] hover:text-white"
        >
          {s.disconnectButton}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-[calc(100dvh-114px)] w-full overflow-hidden bg-[#07060B] md:h-[calc(100dvh-114px)]">
      {/* Desktop Spaces Sidebar */}
      <aside className="hidden w-[290px] shrink-0 border-e border-purple-500/20 md:block">
        {spacesSidebarBody}
      </aside>

      {/* Mobile Spaces Drawer */}
      {mobileSpacesOpen ? (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="w-[300px] max-w-[85vw] shadow-2xl">{spacesSidebarBody}</div>
          <button
            type="button"
            aria-label={s.cancelButton}
            className="flex-1 bg-black/65 backdrop-blur-xs"
            onClick={() => setMobileSpacesOpen(false)}
          />
        </div>
      ) : null}

      {/* Full-Screen Chai-Style Atmospheric Google Chat Stage */}
      <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#07060B]">
        {/* Blurred Character/Scene Backdrop */}
        {activeTheme && activeTheme.backdropOn ? (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <img
              src={activeTheme.portraitUrl}
              alt=""
              aria-hidden="true"
              className="h-full w-full scale-110 object-cover object-top opacity-[0.20] blur-[22px] transition-all duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#07060B]/70 via-[#0C0818]/75 to-[#07060B]/95" />
          </div>
        ) : null}

        {/* Ambient Radial Mood Glow */}
        {activeTheme ? (
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-[0.22] transition-colors duration-500"
            style={{
              background: `radial-gradient(ellipse at 50% 0%, ${activeTheme.accentColor}, transparent 72%)`,
            }}
          />
        ) : null}

        {!selectedSpace ? (
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.05]">
              <MessageSquare className="h-7 w-7 text-white/70" />
            </div>
            <p className="mt-4 max-w-sm text-sm text-[#D4D4D8]">{s.selectSpacePrompt}</p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileSpacesOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 text-xs font-medium text-white md:hidden"
              >
                <Menu className="h-4 w-4" />
                <span>{s.spacesHeading}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCreateSpaceModal(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 text-xs font-semibold text-[#0C0D10]"
              >
                <Plus className="h-4 w-4" />
                <span>{s.newSpaceButton}</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Compact Frosted Header */}
            <div className="relative z-10 flex items-center justify-between gap-2 border-b border-white/[0.08] bg-[#101217]/80 px-3 py-2 backdrop-blur-md md:px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMobileSpacesOpen(true)}
                  aria-label={s.spacesHeading}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#D4D4D8] hover:bg-white/10 hover:text-white md:hidden"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div
                  className="h-9 w-9 shrink-0 overflow-hidden rounded-xl border border-white/20"
                  style={{ backgroundColor: activeTheme?.accentColor }}
                >
                  {activeTheme ? (
                    <img
                      src={activeTheme.portraitUrl}
                      alt=""
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <Hash className="m-2 h-5 w-5 text-white" />
                  )}
                </div>
                <div className="min-w-0">
                  <h1 className="truncate text-sm font-semibold text-white">
                    {getSpaceTitle(selectedSpace)}
                  </h1>
                  <p className="truncate text-[11px] text-[#A1A1AA]">
                    {getSpaceTypeLabel(selectedSpace)}
                    {selectedSpace.spaceDetails?.description
                      ? ` · ${selectedSpace.spaceDetails.description}`
                      : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0 sm:gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setShowThemePicker((prev) => !prev);
                    setShowMembers(false);
                  }}
                  title={s.spaceThemeLabel}
                  aria-label={s.spaceThemeLabel}
                  className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-colors ${
                    showThemePicker
                      ? 'border-white/30 bg-white/15 text-white'
                      : 'border-white/10 bg-white/[0.05] text-[#D4D4D8] hover:bg-white/[0.1]'
                  }`}
                >
                  <Palette className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !showMembers;
                    setShowMembers(next);
                    setShowThemePicker(false);
                    if (next && selectedSpaceName) {
                      fetchMembers(selectedSpaceName);
                    }
                  }}
                  title={s.membersButton}
                  aria-label={s.membersButton}
                  className={`flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-medium transition-colors sm:min-w-0 ${
                    showMembers
                      ? 'border-white/30 bg-white/15 text-white'
                      : 'border-white/10 bg-white/[0.05] text-[#D4D4D8] hover:bg-white/[0.1]'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  <span className="hidden lg:inline">{s.membersButton}</span>
                </button>

                <button
                  type="button"
                  onClick={() => selectedSpaceName && fetchMessages(selectedSpaceName)}
                  disabled={loadingMessages}
                  title={s.refreshButton}
                  aria-label={s.refreshButton}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#D4D4D8] hover:bg-white/[0.1]"
                >
                  <RefreshCw className={`h-4 w-4 ${loadingMessages ? 'animate-spin' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPendingAction({
                      kind: 'deleteSpace',
                      spaceName: selectedSpace.name,
                      spaceTitle: getSpaceTitle(selectedSpace),
                    })
                  }
                  title={s.deleteSpaceButton}
                  aria-label={s.deleteSpaceButton}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-200 hover:bg-red-500/20"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Optional Local Theme & Backdrop Picker */}
            {showThemePicker && activeTheme ? (
              <div className="relative z-10 border-b border-white/[0.08] bg-[#12141A]/95 px-4 py-3 backdrop-blur-md">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5">
                  <span className="text-xs font-semibold text-white">{s.spaceThemeLabel}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateSelectedSpaceTheme({ backdropOn: !activeTheme.backdropOn })
                      }
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 text-xs text-[#E4E4E7] hover:bg-white/10"
                    >
                      {activeTheme.backdropOn ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                      <span>{s.toggleBackdropLabel}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowThemePicker(false)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9CA3AF] hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 overflow-x-auto py-1">
                    {PRESET_PORTRAITS.map((p) => {
                      const chosen = activeTheme.portraitUrl === p.url;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => updateSelectedSpaceTheme({ portraitUrl: p.url })}
                          className={`h-11 w-9 shrink-0 overflow-hidden rounded-lg transition-all ${
                            chosen
                              ? 'ring-2 ring-white ring-offset-2 ring-offset-[#12141A]'
                              : 'opacity-65 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={p.url}
                            alt={p.label}
                            className="h-full w-full object-cover object-top"
                          />
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {SPACE_ACCENT_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        aria-label={hex}
                        onClick={() => updateSelectedSpaceTheme({ accentColor: hex })}
                        className={`h-7 w-7 rounded-full border transition-transform ${
                          activeTheme.accentColor === hex
                            ? 'scale-110 border-white'
                            : 'border-white/25'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {/* Optional Space Members Panel */}
            {showMembers ? (
              <div className="relative z-10 border-b border-white/[0.08] bg-[#12141A]/95 px-4 py-3 backdrop-blur-md">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-white">
                  <span>{s.membersHeading}</span>
                  <button
                    type="button"
                    onClick={() => setShowMembers(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9CA3AF] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {loadingMembers ? (
                  <div className="h-6 w-48 animate-pulse rounded bg-white/10" />
                ) : members.length === 0 ? (
                  <p className="text-xs text-[#9CA3AF]">{s.noMembersFound}</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {members.map((m) => (
                      <span
                        key={m.name}
                        className="rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs text-[#E4E4E7]"
                      >
                        {m.member?.displayName || m.member?.name || m.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {/* Chai-Style Message Bubbles Stream */}
            <div className="relative z-10 flex-1 overflow-y-auto px-3 py-4 sm:px-5 sm:py-5">
              <div className="mx-auto max-w-3xl space-y-4">
                {loadingMessages ? (
                  <div className="space-y-3">
                    {[0, 1, 2].map((idx) => (
                      <div
                        key={idx}
                        className={`h-16 w-[76%] animate-pulse rounded-2xl bg-white/[0.06] ${
                          idx % 2 === 1 ? 'ms-auto' : ''
                        }`}
                      />
                    ))}
                  </div>
                ) : messagesError ? (
                  renderApiErrorBanner(
                    messagesError,
                    () => selectedSpaceName && fetchMessages(selectedSpaceName)
                  )
                ) : messages.length === 0 ? (
                  <div className="rounded-2xl border border-white/[0.1] bg-[#14161D]/85 px-5 py-9 text-center backdrop-blur-md">
                    <p className="text-sm font-semibold text-white">{s.noMessagesTitle}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                      {s.noMessagesBody}
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const senderName = msg.sender?.displayName || msg.sender?.name || 'Member';
                    const mine = isOwnMessage(msg);
                    const isEditing = editingMessageName === msg.name;
                    const bodyText = msg.text || msg.formattedText || '';
                    const detected = detectTextLanguage(bodyText, uiLanguage);

                    return (
                      <div
                        key={msg.name}
                        className={`flex gap-2.5 ${mine ? 'justify-end' : 'justify-start'}`}
                      >
                        {!mine ? (
                          <div
                            className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-xs font-semibold text-white shadow-sm"
                            style={{ backgroundColor: activeTheme?.accentColor || '#1E3A5F' }}
                          >
                            {senderName.charAt(0).toUpperCase()}
                          </div>
                        ) : null}

                        <div
                          className={`flex max-w-[86%] flex-col sm:max-w-[78%] ${
                            mine ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div className="mb-1 flex items-center gap-2 px-1 text-[11px] text-[#B4B4BC]">
                            <span className="font-semibold text-white/90">
                              {mine ? s.youLabel : senderName}
                            </span>
                            {msg.createTime ? (
                              <span className="text-[10.5px] text-[#9CA3AF] tabular-nums">
                                {formatMessageTime(msg.createTime, meta.locale)}
                              </span>
                            ) : null}
                          </div>

                          <div
                            className={`w-full rounded-2xl px-4 py-3 shadow-sm ${
                              mine
                                ? 'text-white'
                                : 'border border-white/[0.1] bg-[#161922]/92 text-[#F4F4F6] backdrop-blur-md'
                            }`}
                            style={
                              mine
                                ? { backgroundColor: activeTheme?.accentColor || '#1E3A5F' }
                                : undefined
                            }
                          >
                            {isEditing ? (
                              <div className="space-y-2">
                                <textarea
                                  rows={2}
                                  dir="auto"
                                  value={editingText}
                                  onChange={(e) => setEditingText(e.target.value)}
                                  className="w-full resize-none rounded-xl border border-white/20 bg-black/40 px-3 py-2 text-sm text-white outline-none focus:border-white/50"
                                />
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingMessageName(null);
                                      setEditingText('');
                                    }}
                                    className="min-h-[36px] rounded-lg px-3 text-xs text-white/80 hover:bg-black/25"
                                  >
                                    {s.cancelButton}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={!editingText.trim()}
                                    onClick={() =>
                                      setPendingAction({
                                        kind: 'editMessage',
                                        messageName: msg.name,
                                        spaceTitle: getSpaceTitle(selectedSpace),
                                        text: editingText.trim(),
                                      })
                                    }
                                    className="min-h-[36px] rounded-lg bg-white px-3.5 text-xs font-semibold text-[#0C0D10] disabled:opacity-40"
                                  >
                                    {s.saveButton}
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <RichMessageText
                                text={bodyText}
                                language={detected.code}
                                dir={detected.dir}
                                isUser={mine}
                                scale="md"
                              />
                            )}
                          </div>

                          {/* Reactions & Message Actions */}
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 px-1 text-[11px]">
                            {msg.emojiReactionSummaries?.map((rx, idx) => {
                              const emojiStr =
                                rx.emoji?.unicode || rx.emoji?.customEmoji?.emojiName || '👍';
                              return (
                                <span
                                  key={idx}
                                  className="rounded-md border border-white/10 bg-[#14161D]/85 px-2 py-0.5 text-[#E4E4E7] tabular-nums"
                                >
                                  {emojiStr} {rx.reactionCount ?? 1}
                                </span>
                              );
                            })}

                            <div className="inline-flex items-center gap-0.5 rounded-lg border border-white/10 bg-[#14161D]/75 px-1">
                              <SmilePlus className="mx-1 h-3 w-3 text-[#71717A]" />
                              {QUICK_REACTIONS.map((emoji) => (
                                <button
                                  key={emoji}
                                  type="button"
                                  onClick={() =>
                                    setPendingAction({
                                      kind: 'addReaction',
                                      messageName: msg.name,
                                      emoji,
                                    })
                                  }
                                  className="flex h-8 w-8 items-center justify-center rounded-md text-xs hover:bg-white/10"
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingMessageName(msg.name);
                                setEditingText(bodyText);
                              }}
                              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[#A1A1AA] hover:bg-white/10 hover:text-white"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>{s.editButton}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingAction({
                                  kind: 'deleteMessage',
                                  messageName: msg.name,
                                  spaceTitle: getSpaceTitle(selectedSpace),
                                  preview: bodyText.slice(0, 120),
                                })
                              }
                              className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-red-300/80 hover:bg-red-500/15 hover:text-red-200"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>{s.deleteButton}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={streamEndRef} />
              </div>
            </div>

            {/* Composer + Chai-Style Reply Variant Switcher (< 1 / N >) */}
            <div className="relative z-10 border-t border-purple-500/20 bg-[#0A0714]/95 px-3 pb-3 pt-2.5 backdrop-blur-md sm:px-5">
              <div className="mx-auto max-w-3xl space-y-2">
                {/* Reply Suggestion & Swipe Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={generatingDrafts}
                      onClick={handleGenerateReplyVariants}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3 text-xs font-medium text-white transition-colors hover:bg-white/15 disabled:opacity-50"
                    >
                      <Sparkles className={`h-3.5 w-3.5 ${generatingDrafts ? 'animate-pulse' : ''}`} />
                      <span>
                        {generatingDrafts ? s.generatingDrafts : s.suggestRepliesButton}
                      </span>
                    </button>

                    <select
                      aria-label={s.draftLangLabel}
                      value={draftLang}
                      onChange={(e) => setDraftLang(e.target.value as SupportedLanguage)}
                      className="min-h-[38px] rounded-xl border border-white/10 bg-[#0C0D10] px-2.5 text-xs text-[#E4E4E7] outline-none"
                    >
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code} className="bg-[#15171E]">
                          {lang.nativeName}
                        </option>
                      ))}
                    </select>
                  </div>

                  {draftVariants.length > 0 ? (
                    <div className="flex items-center gap-1 rounded-xl border border-white/15 bg-white/[0.06] px-1.5 py-0.5 text-xs text-white">
                      <button
                        type="button"
                        onClick={() => handleStepVariant(-1)}
                        aria-label="Previous draft"
                        className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <span className="px-1.5 font-medium tabular-nums">
                        {draftVariantIdx + 1}/{draftVariants.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleStepVariant(1)}
                        aria-label="Next draft"
                        className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/10"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={generatingDrafts}
                        onClick={handleGenerateReplyVariants}
                        className="ms-1 flex h-8 items-center gap-1 rounded-lg bg-white/10 px-2 text-[11px] font-medium hover:bg-white/20"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>{s.rerollDraftsButton}</span>
                      </button>
                    </div>
                  ) : (
                    <span className="hidden text-[11px] text-[#71717A] sm:inline">
                      {s.noMessagesHint}
                    </span>
                  )}
                </div>

                {draftError ? (
                  <p className="text-[11px] text-amber-300">{draftError}</p>
                ) : null}

                {/* Message Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!composerText.trim() || !selectedSpace) return;
                    setPendingAction({
                      kind: 'sendMessage',
                      spaceName: selectedSpace.name,
                      spaceTitle: getSpaceTitle(selectedSpace),
                      text: composerText.trim(),
                    });
                  }}
                  className="flex items-end gap-2 rounded-2xl border border-white/15 bg-[#0C0D10] p-1.5 focus-within:border-white/40 sm:p-2"
                >
                  <textarea
                    rows={1}
                    dir="auto"
                    value={composerText}
                    onChange={(e) => setComposerText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        if (composerText.trim() && selectedSpace) {
                          setPendingAction({
                            kind: 'sendMessage',
                            spaceName: selectedSpace.name,
                            spaceTitle: getSpaceTitle(selectedSpace),
                            text: composerText.trim(),
                          });
                        }
                      }
                    }}
                    placeholder={s.composerPlaceholder}
                    className="max-h-32 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-white placeholder:text-[#71717A] outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!composerText.trim()}
                    className="flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-35 whitespace-nowrap"
                    style={{ backgroundColor: activeTheme?.accentColor || '#1E3A5F' }}
                    aria-label={s.sendButton}
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">{s.sendButton}</span>
                  </button>
                </form>
              </div>
            </div>
          </>
        )}
      </main>

      {/* Create Space Modal / Bottom Sheet */}
      {showCreateSpaceModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={s.newSpaceButton}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setShowCreateSpaceModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl border border-white/12 bg-[#14161D] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:max-w-md sm:rounded-2xl sm:p-6"
          >
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-white/20 sm:hidden" />
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-white">{s.newSpaceButton}</h2>
              <button
                type="button"
                onClick={() => setShowCreateSpaceModal(false)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#9CA3AF] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newSpaceName.trim()) return;
                setPendingAction({
                  kind: 'createSpace',
                  displayName: newSpaceName.trim(),
                  description: newSpaceDesc.trim(),
                  theme: {
                    portraitUrl: newSpacePortrait,
                    accentColor: newSpaceAccent,
                    backdropOn: true,
                  },
                });
              }}
              className="mt-4 space-y-4"
            >
              <div>
                <div className="mb-1.5 text-[11px] font-medium text-[#9CA3AF]">
                  {s.quickTemplatesLabel}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SPACE_TEMPLATES[uiLanguage].map((tpl) => (
                    <button
                      key={tpl.name}
                      type="button"
                      onClick={() => {
                        setNewSpaceName(tpl.name);
                        setNewSpaceDesc(tpl.desc);
                      }}
                      className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs text-[#E4E4E7] hover:bg-white/10"
                    >
                      {tpl.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#E4E4E7]">
                  {s.newSpaceNameLabel}
                </label>
                <input
                  type="text"
                  required
                  dir="auto"
                  value={newSpaceName}
                  onChange={(e) => setNewSpaceName(e.target.value)}
                  placeholder={s.newSpaceNamePlaceholder}
                  className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#0C0D10] px-3.5 text-sm text-white placeholder:text-[#71717A] outline-none focus:border-white/40"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#E4E4E7]">
                  {s.newSpaceDescLabel}
                </label>
                <input
                  type="text"
                  dir="auto"
                  value={newSpaceDesc}
                  onChange={(e) => setNewSpaceDesc(e.target.value)}
                  placeholder={s.newSpaceDescPlaceholder}
                  className="min-h-[44px] w-full rounded-xl border border-white/12 bg-[#0C0D10] px-3.5 text-sm text-white placeholder:text-[#71717A] outline-none focus:border-white/40"
                />
              </div>

              <div>
                <div className="mb-2 text-xs font-medium text-[#E4E4E7]">{s.spaceThemeLabel}</div>
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {PRESET_PORTRAITS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setNewSpacePortrait(p.url)}
                      className={`h-12 w-10 shrink-0 overflow-hidden rounded-lg transition-all ${
                        newSpacePortrait === p.url
                          ? 'ring-2 ring-white ring-offset-2 ring-offset-[#14161D]'
                          : 'opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={p.url}
                        alt={p.label}
                        className="h-full w-full object-cover object-top"
                      />
                    </button>
                  ))}
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  {SPACE_ACCENT_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={hex}
                      onClick={() => setNewSpaceAccent(hex)}
                      className={`h-7 w-7 rounded-full border ${
                        newSpaceAccent === hex ? 'scale-110 border-white' : 'border-white/25'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={!newSpaceName.trim()}
                className="min-h-[48px] w-full rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                style={{ backgroundColor: newSpaceAccent }}
              >
                {s.createSpaceSubmit}
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {/* Mandatory User Confirmation Dialog for Every Mutating / Destructive Action */}
      {pendingAction ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <div className="w-full rounded-t-3xl border border-white/12 bg-[#14161D] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:max-w-md sm:rounded-2xl sm:p-6">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-white/20 sm:hidden" />
            <h3 className="text-sm font-semibold text-white">
              {pendingAction.kind === 'sendMessage'
                ? s.confirmSendTitle
                : pendingAction.kind === 'editMessage'
                  ? s.confirmEditTitle
                  : pendingAction.kind === 'deleteMessage'
                    ? s.confirmDeleteMsgTitle
                    : pendingAction.kind === 'createSpace'
                      ? s.confirmCreateSpaceTitle
                      : pendingAction.kind === 'deleteSpace'
                        ? s.confirmDeleteSpaceTitle
                        : s.confirmReactionTitle}
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-[#D4D4D8]">
              {pendingAction.kind === 'sendMessage'
                ? s.confirmSendBody.replace('{target}', pendingAction.spaceTitle)
                : pendingAction.kind === 'editMessage'
                  ? s.confirmEditBody.replace('{target}', pendingAction.spaceTitle)
                  : pendingAction.kind === 'deleteMessage'
                    ? s.confirmDeleteMsgBody.replace('{target}', pendingAction.spaceTitle)
                    : pendingAction.kind === 'createSpace'
                      ? s.confirmCreateSpaceBody.replace('{target}', pendingAction.displayName)
                      : pendingAction.kind === 'deleteSpace'
                        ? s.confirmDeleteSpaceBody.replace('{target}', pendingAction.spaceTitle)
                        : s.confirmReactionBody.replace('{target}', pendingAction.emoji)}
            </p>

            {(pendingAction.kind === 'sendMessage' ||
              pendingAction.kind === 'editMessage' ||
              pendingAction.kind === 'deleteMessage') && (
              <div
                dir="auto"
                className="mt-3 max-h-36 overflow-y-auto rounded-xl border border-white/10 bg-[#0C0D10] p-3 text-xs leading-relaxed text-white"
              >
                {pendingAction.kind === 'deleteMessage'
                  ? pendingAction.preview
                  : pendingAction.text}
              </div>
            )}

            {actionError ? (
              <div className="mt-3 rounded-xl border border-red-500/30 bg-red-950/40 px-3 py-2 text-xs text-red-200">
                {actionError}
              </div>
            ) : null}

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isExecutingAction}
                onClick={() => {
                  setPendingAction(null);
                  setActionError(null);
                }}
                className="min-h-[44px] rounded-xl px-4 text-xs font-medium text-[#A1A1AA] hover:bg-white/10 hover:text-white"
              >
                {s.cancelButton}
              </button>
              <button
                type="button"
                disabled={isExecutingAction}
                onClick={executePendingAction}
                className={`min-h-[44px] rounded-xl px-5 text-xs font-semibold transition-opacity disabled:opacity-50 ${
                  pendingAction.kind === 'deleteMessage' || pendingAction.kind === 'deleteSpace'
                    ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                    : 'bg-white text-[#0C0D10] hover:opacity-90'
                }`}
              >
                {isExecutingAction ? s.executingAction : s.confirmButton}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
