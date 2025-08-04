export interface Suggestion {
  display: string; // 表示する文字列
  value: string; // 選択されたものを管理する値 IDなど
}

export interface Mention {
  id: string;
  display: string;
  value: string;
  startIndex: number;
  endIndex: number;
}

export interface MentionTextFieldProps {
  triggerChar?: string;
  onChangeTarget?: (query: string) => void;
  suggestions?: Suggestion[];
  onMentionSelect?: (mention: Suggestion) => void;
  mentions?: Mention[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  maxRows?: number;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
  label?: string;
  variant?: "filled" | "outlined" | "standard";
  fullWidth?: boolean;
  size?: "small" | "medium";
}
