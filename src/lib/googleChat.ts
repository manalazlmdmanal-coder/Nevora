const CHAT_API_BASE = 'https://chat.googleapis.com/v1';

export interface GoogleChatSpace {
  name: string;
  type?: string;
  spaceType?: 'SPACE' | 'GROUP_CHAT' | 'DIRECT_MESSAGE' | 'SPACE_TYPE_UNSPECIFIED';
  displayName?: string;
  singleUserBotDm?: boolean;
  threaded?: boolean;
  spaceDetails?: {
    description?: string;
    guidelines?: string;
  };
  membershipCount?: {
    joinedDirectHumanUserCount?: number;
    joinedGroupCount?: number;
  };
  createTime?: string;
}

export interface GoogleChatReactionSummary {
  emoji?: {
    unicode?: string;
    customEmoji?: {
      name?: string;
      emojiName?: string;
    };
  };
  reactionCount?: number;
}

export interface GoogleChatMessage {
  name: string;
  sender?: {
    name?: string;
    displayName?: string;
    type?: 'HUMAN' | 'BOT' | 'TYPE_UNSPECIFIED';
  };
  createTime?: string;
  lastUpdateTime?: string;
  text?: string;
  formattedText?: string;
  thread?: {
    name?: string;
  };
  emojiReactionSummaries?: GoogleChatReactionSummary[];
  attachment?: Array<{
    name?: string;
    contentName?: string;
    contentType?: string;
  }>;
}

export interface GoogleChatMembership {
  name: string;
  role?: string;
  member?: {
    name?: string;
    displayName?: string;
    type?: string;
  };
  createTime?: string;
}

export class GoogleChatApiError extends Error {
  status: number;
  isNotConfigured404: boolean;
  isAuthError: boolean;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'GoogleChatApiError';
    this.status = status;
    const lower = message.toLowerCase();
    this.isNotConfigured404 =
      status === 404 ||
      lower.includes('google chat app not found') ||
      lower.includes('turn on the chat api');
    this.isAuthError =
      status === 401 ||
      (status === 403 &&
        (lower.includes('insufficient') ||
          lower.includes('unauthorized') ||
          lower.includes('invalid') ||
          lower.includes('scope')));
  }
}

async function chatFetch<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${CHAT_API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers ?? {}),
    },
  });

  if (!res.ok) {
    let errorMsg = `Google Chat API error (${res.status})`;
    try {
      const errJson = (await res.json()) as {
        error?: { message?: string; status?: string };
      };
      if (errJson?.error?.message) {
        errorMsg = errJson.error.message;
      }
    } catch {
      // ignore non-json error bodies
    }
    throw new GoogleChatApiError(errorMsg, res.status);
  }

  if (res.status === 204) {
    return {} as T;
  }

  const text = await res.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

export async function listGoogleChatSpaces(accessToken: string): Promise<GoogleChatSpace[]> {
  const data = await chatFetch<{ spaces?: GoogleChatSpace[] }>(
    '/spaces?pageSize=50',
    accessToken
  );
  return Array.isArray(data.spaces) ? data.spaces : [];
}

export async function createGoogleChatSpace(
  accessToken: string,
  displayName: string,
  description?: string
): Promise<GoogleChatSpace> {
  const body: {
    spaceType: 'SPACE';
    displayName: string;
    spaceDetails?: { description: string };
  } = {
    spaceType: 'SPACE',
    displayName: displayName.trim(),
  };
  if (description && description.trim()) {
    body.spaceDetails = { description: description.trim() };
  }
  return chatFetch<GoogleChatSpace>('/spaces', accessToken, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function deleteGoogleChatSpace(
  accessToken: string,
  spaceName: string
): Promise<void> {
  await chatFetch<Record<string, never>>(`/${spaceName}`, accessToken, {
    method: 'DELETE',
  });
}

export async function listGoogleChatMessages(
  accessToken: string,
  spaceName: string
): Promise<GoogleChatMessage[]> {
  const data = await chatFetch<{ messages?: GoogleChatMessage[] }>(
    `/${spaceName}/messages?pageSize=50&orderBy=createTime%20desc`,
    accessToken
  );
  const items = Array.isArray(data.messages) ? data.messages : [];
  return [...items].reverse();
}

export async function sendGoogleChatMessage(
  accessToken: string,
  spaceName: string,
  text: string,
  threadName?: string
): Promise<GoogleChatMessage> {
  const body: { text: string; thread?: { name: string } } = {
    text: text.trim(),
  };
  if (threadName) {
    body.thread = { name: threadName };
  }
  return chatFetch<GoogleChatMessage>(`/${spaceName}/messages`, accessToken, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function updateGoogleChatMessage(
  accessToken: string,
  messageName: string,
  text: string
): Promise<GoogleChatMessage> {
  return chatFetch<GoogleChatMessage>(
    `/${messageName}?updateMask=text`,
    accessToken,
    {
      method: 'PATCH',
      body: JSON.stringify({ text: text.trim() }),
    }
  );
}

export async function deleteGoogleChatMessage(
  accessToken: string,
  messageName: string
): Promise<void> {
  await chatFetch<Record<string, never>>(`/${messageName}`, accessToken, {
    method: 'DELETE',
  });
}

export async function listGoogleChatMemberships(
  accessToken: string,
  spaceName: string
): Promise<GoogleChatMembership[]> {
  const data = await chatFetch<{ memberships?: GoogleChatMembership[] }>(
    `/${spaceName}/members?pageSize=50`,
    accessToken
  );
  return Array.isArray(data.memberships) ? data.memberships : [];
}

export async function addGoogleChatReaction(
  accessToken: string,
  messageName: string,
  unicode: string
): Promise<void> {
  await chatFetch<unknown>(`/${messageName}/reactions`, accessToken, {
    method: 'POST',
    body: JSON.stringify({ emoji: { unicode } }),
  });
}
