import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, MessagesSquare, Plus, Search, X } from 'lucide-react';
import type {
  CharacterProfile,
  ConversationRecord,
  SupportedLanguage,
} from '../types/novera';
import { formatMessageTime, getLanguageMeta } from '../lib/languageDetect';
import { CHATS_LIST_LABELS, getUniverseLabel, LAUNCH_LABELS } from '../lib/extraLabels';
import { CharacterAvatar } from './CharacterAvatar';

interface ChatsListViewProps {
  characters: CharacterProfile[];
  conversations: Record<string, ConversationRecord>;
  activeCharacterId: string;
  uiLanguage: SupportedLanguage;
  onSelectCharacter: (characterId: string) => void;
  onOpenCreateCharacter: () => void;
  onOpenGoogleChat: () => void;
}

export function ChatsListView({
  characters,
  conversations,
  activeCharacterId,
  uiLanguage,
  onSelectCharacter,
  onOpenCreateCharacter,
  onOpenGoogleChat,
}: ChatsListViewProps) {
  const cLabels = CHATS_LIST_LABELS[uiLanguage];
  const launch = LAUNCH_LABELS[uiLanguage];
  const uiMeta = getLanguageMeta(uiLanguage);
  const ChevronIcon = uiMeta.dir === 'rtl' ? ChevronLeft : ChevronRight;
  const [query, setQuery] = useState('');

  const sortedRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = characters.filter((char) => {
      if (!q) return true;
      const conv = conversations[char.id];
      const lastMsg = conv?.messages[conv.messages.length - 1]?.content ?? '';
      return (
        char.name.toLowerCase().includes(q) ||
        char.role[uiLanguage].toLowerCase().includes(q) ||
        lastMsg.toLowerCase().includes(q) ||
        getUniverseLabel(char.universe, uiLanguage).toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      const convA = conversations[a.id];
      const convB = conversations[b.id];
      const userTurnsA = (convA?.messages.length ?? 0) > 1 ? 1 : 0;
      const userTurnsB = (convB?.messages.length ?? 0) > 1 ? 1 : 0;
      if (userTurnsA !== userTurnsB) return userTurnsB - userTurnsA;
      if (a.id === activeCharacterId && b.id !== activeCharacterId) return -1;
      if (b.id === activeCharacterId && a.id !== activeCharacterId) return 1;
      const timeA = convA?.updatedAt ? new Date(convA.updatedAt).getTime() : 0;
      const timeB = convB?.updatedAt ? new Date(convB.updatedAt).getTime() : 0;
      return timeB - timeA;
    });
  }, [characters, conversations, activeCharacterId, query, uiLanguage]);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-28 pt-5 md:px-8 md:pt-8">
      {/* Clean Header matching Screenshot #2 ("Chats") */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          {cLabels.chatsHeading}
        </h1>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenGoogleChat}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-purple-500/25 bg-[#120D22] px-3 text-xs font-medium text-purple-100 transition-colors hover:border-purple-400/50 hover:text-white"
          >
            <MessagesSquare className="h-3.5 w-3.5 text-purple-300" />
            <span>{launch.workspaceChatsTab}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCreateCharacter}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#9333EA] px-3.5 text-xs font-semibold text-white shadow-[0_0_16px_rgba(124,58,237,0.4)] hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">{cLabels.newChatButton}</span>
          </button>
        </div>
      </div>

      {/* Quick Search */}
      <div className="relative mt-4">
        <Search className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-purple-300/65 start-3.5" />
        <input
          type="text"
          dir="auto"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={cLabels.chatsSearchPlaceholder}
          className="h-11 w-full rounded-2xl border border-purple-500/20 bg-[#110D1D] ps-10 pe-9 text-sm text-white placeholder:text-[#7D749E] outline-none transition-colors focus:border-purple-400"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#9B93B8] hover:text-white end-2.5"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {/* Ongoing Conversation Rows (Chai-style clean rows) */}
      {sortedRows.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-purple-500/25 bg-[#100C1C] px-6 py-12 text-center text-sm text-[#B4AED0]">
          {cLabels.emptyChats}
        </div>
      ) : (
        <div className="mt-4 divide-y divide-purple-500/12 overflow-hidden rounded-2xl border border-purple-500/15 bg-[#0E0A18]/90">
          {sortedRows.map((char) => {
            const conv = conversations[char.id];
            const msgCount = conv?.messages.length ?? 0;
            const lastMsg = conv?.messages[msgCount - 1];
            const previewText = lastMsg
              ? lastMsg.content.replace(/\*/g, '').replace(/\s+/g, ' ').trim()
              : char.scenario[uiLanguage];
            const isCurrent = char.id === activeCharacterId;
            const isPrivate = (char.visibility ?? 'public') === 'private';

            return (
              <button
                key={char.id}
                type="button"
                onClick={() => onSelectCharacter(char.id)}
                className={`flex w-full items-center gap-3.5 px-4 py-3.5 text-start transition-colors hover:bg-purple-500/10 ${
                  isCurrent ? 'bg-purple-600/12' : ''
                }`}
              >
                <CharacterAvatar character={char} size="md" />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate text-sm font-semibold text-white">
                        {char.name}
                      </span>
                      {isPrivate ? (
                        <Lock className="h-3 w-3 shrink-0 text-amber-300" />
                      ) : null}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 text-[11px] text-[#9B93B8] tabular-nums">
                      {lastMsg ? (
                        <span>{formatMessageTime(lastMsg.createdAt, uiMeta.locale)}</span>
                      ) : null}
                    </div>
                  </div>

                  <p className="mt-0.5 truncate text-[11.5px] font-medium text-purple-300/80">
                    {char.role[uiLanguage]}
                  </p>

                  <p
                    dir={lastMsg?.dir ?? uiMeta.dir}
                    className="mt-0.5 truncate text-xs text-[#A79EC7]"
                  >
                    {previewText}
                  </p>
                </div>

                <ChevronIcon className="h-4 w-4 shrink-0 text-[#7D749E]" />
              </button>
            );
          })}
        </div>
      )}
    </main>
  );
}
