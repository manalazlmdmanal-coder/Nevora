import type { SupportedLanguage, TextDirection } from '../types/novera';

interface RichMessageTextProps {
  text: string;
  language: SupportedLanguage;
  dir: TextDirection;
  isUser?: boolean;
  scale?: 'sm' | 'md' | 'lg';
}

interface TextSegment {
  type: 'action' | 'dialogue' | 'plain';
  content: string;
}

function parseRoleplaySegments(raw: string): TextSegment[] {
  const segments: TextSegment[] = [];
  const pattern =
    /(\*[^*\n]+\*)|("[^"\n]+")|(«[^»\n]+»)|(「[^」\n]+」)|(“[^”\n]+”)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'plain',
        content: raw.slice(lastIndex, match.index),
      });
    }

    if (match[1]) {
      segments.push({
        type: 'action',
        content: match[1].slice(1, -1).trim(),
      });
    } else {
      segments.push({
        type: 'dialogue',
        content: match[0],
      });
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < raw.length) {
    segments.push({
      type: 'plain',
      content: raw.slice(lastIndex),
    });
  }

  return segments;
}

const SCALE_CLASSES: Record<NonNullable<RichMessageTextProps['scale']>, string> = {
  sm: 'text-[13.5px] leading-[1.72]',
  md: 'text-[15px] leading-[1.8]',
  lg: 'text-[16.5px] leading-[1.88]',
};

export function RichMessageText({
  text,
  language,
  dir,
  isUser = false,
  scale = 'md',
}: RichMessageTextProps) {
  const paragraphs = text.split(/\n{2,}/);
  const useItalic = language === 'en' || language === 'fr' || language === 'es';

  return (
    <div
      dir={dir}
      data-script={language}
      className={`space-y-2.5 ${SCALE_CLASSES[scale]} ${dir === 'rtl' ? 'text-right' : 'text-left'}`}
    >
      {paragraphs.map((paragraph, pIdx) => {
        const lines = paragraph.split('\n');
        return (
          <p key={pIdx} className="whitespace-pre-wrap break-words">
            {lines.map((line, lIdx) => {
              const segments = parseRoleplaySegments(line);
              return (
                <span key={lIdx}>
                  {segments.map((seg, sIdx) => {
                    if (seg.type === 'action') {
                      return (
                        <span
                          key={sIdx}
                          className={
                            isUser
                              ? `${useItalic ? 'italic' : 'font-normal'} text-white/70`
                              : `${useItalic ? 'italic' : 'font-normal'} text-[#A1A1AA]`
                          }
                        >
                          {seg.content}
                        </span>
                      );
                    }
                    if (seg.type === 'dialogue') {
                      return (
                        <span
                          key={sIdx}
                          className={
                            isUser
                              ? 'font-medium text-white'
                              : 'font-medium text-[#FAFAFA]'
                          }
                        >
                          {seg.content}
                        </span>
                      );
                    }
                    return (
                      <span
                        key={sIdx}
                        className={isUser ? 'text-white/95' : 'text-[#E4E4E7]'}
                      >
                        {seg.content}
                      </span>
                    );
                  })}
                  {lIdx < lines.length - 1 ? <br /> : null}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
}
