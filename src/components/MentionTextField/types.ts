export interface Suggestion {
  display: string; // 表示する文字列
  value: string; // 選択されたものを管理する値 IDなど
}

export interface Mention {
  id: string;
  display: string;
  value: string;
}

export interface MentionTextFieldProps {
  triggerChar?: string;
  onChangeTarget?: (query: string) => void;
  suggestions?: Suggestion[];
  onMentionSelect?: (mention: Mention) => void;
  onMentionDelete?: (mention: Mention) => void;
  mentions?: Mention[];
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  minRows?: number;
  maxRows?: number;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
  label?: string;
}
