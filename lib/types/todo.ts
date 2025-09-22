export interface Label {
  id: string;
  idBoard: string;
  name: string;
  color: string;
  uses: number;
}

export interface CheckItem {
  id: string;
  name: string;
  nameData?: {
    emoji: Record<string, unknown>;
  };
  pos: number;
  state: 'incomplete' | 'complete';
}

export interface Checklist {
  id: string;
  name: string;
  pos: number;
  checkItems: CheckItem[];
}

export interface Member {
  id: string;
  avatarHash: string | null;
  avatarUrl: string | null;
  fullName: string;
  initials: string;
  username: string;
}

export interface Badges {
  votes: number;
  viewingMemberVoted: boolean;
  subscribed: boolean;
  fogbugz: string;
  checkItems: number;
  checkItemsChecked: number;
  comments: number;
  attachments: number;
  description: boolean;
  due: string | null;
  dueComplete: boolean;
}

export interface Todo {
  id: string;
  name: string;
  desc: string | null;
  due: string | null;
  dueComplete: boolean;
  closed: boolean;
  url: string;
  shortUrl: string;
  pos: number;
  labels: Label[];
  checklists: Checklist[];
  members: Member[];
  badges: Badges;
  idBoard: string;
  idList: string;
  dateLastActivity: string;
  shortLink: string;
}

export interface Board {
  id: string;
  name: string;
  desc: string;
  closed: boolean;
  url: string;
  shortUrl: string;
}

export interface TodoUpdate {
  name?: string;
  desc?: string | null;
  due?: string | null;
  dueComplete?: boolean;
  closed?: boolean;
}

export interface ChecklistItemUpdate {
  state: 'incomplete' | 'complete';
}