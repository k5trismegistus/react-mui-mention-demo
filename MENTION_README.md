# MUI Mention TextField

Slack のようなメンション機能を持つ Material-UI ベースのテキストフィールドコンポーネント

## 特徴

- **リッチなメンション機能**: @トリガーでユーザーサジェスト表示
- **Material-UI 統合**: MUI のテーマシステムと完全統合
- **TypeScript 完全対応**: 型安全な開発体験
- **日本語 IME 対応**: 日本語入力を邪魔しない設計
- **アクセシビリティ**: キーボードナビゲーション対応
- **カスタマイズ可能**: 豊富な props でカスタマイズ

## インストール

```bash
npm install @tiptap/react @tiptap/core @tiptap/starter-kit @tiptap/extension-mention @tiptap/suggestion tippy.js
```

## 使用方法

### 基本的な使用例

```tsx
import { useState } from "react";
import { MentionTextField } from "./components/MentionTextField";
import type { Suggestion, Mention } from "./components/MentionTextField";

function App() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [mentions, setMentions] = useState<Mention[]>([]);
  const [textValue, setTextValue] = useState("");

  // サンプルユーザーデータ
  const sampleUsers: Suggestion[] = [
    { display: "田中太郎", value: "user-1" },
    { display: "山田花子", value: "user-2" },
    { display: "佐藤次郎", value: "user-3" },
  ];

  const handleChangeTarget = (query: string) => {
    const filtered = sampleUsers.filter((user) =>
      user.display.toLowerCase().includes(query.toLowerCase())
    );
    setSuggestions(filtered);
  };

  const handleMentionSelect = (mention: Mention) => {
    setMentions((prev) => [...prev, mention]);
  };

  return (
    <MentionTextField
      triggerChar="@"
      onChangeTarget={handleChangeTarget}
      suggestions={suggestions}
      onMentionSelect={handleMentionSelect}
      placeholder="@を入力してユーザーをメンションしてください..."
      value={textValue}
      onChange={setTextValue}
      label="メッセージ"
      minRows={3}
      maxRows={8}
    />
  );
}
```

## API リファレンス

### MentionTextField Props

| プロパティ        | 型                           | デフォルト値                        | 説明                              |
| ----------------- | ---------------------------- | ----------------------------------- | --------------------------------- |
| `triggerChar`     | `string`                     | `'@'`                               | メンションを開始するトリガー文字  |
| `onChangeTarget`  | `(query: string) => void`    | -                                   | @に続く文字列入力時のコールバック |
| `suggestions`     | `Suggestion[]`               | `[]`                                | メンション候補のリスト            |
| `onMentionSelect` | `(mention: Mention) => void` | -                                   | メンション選択時のコールバック    |
| `placeholder`     | `string`                     | `'メンションを入力してください...'` | プレースホルダーテキスト          |
| `value`           | `string`                     | `''`                                | テキストフィールドの値            |
| `onChange`        | `(value: string) => void`    | -                                   | テキスト変更時のコールバック      |
| `minRows`         | `number`                     | `1`                                 | 最小行数                          |
| `maxRows`         | `number`                     | `10`                                | 最大行数                          |
| `disabled`        | `boolean`                    | `false`                             | 無効状態                          |
| `error`           | `boolean`                    | `false`                             | エラー状態                        |
| `helperText`      | `string`                     | -                                   | ヘルパーテキスト                  |
| `label`           | `string`                     | -                                   | ラベルテキスト                    |

### 型定義

```tsx
interface Suggestion {
  display: string; // 表示する文字列
  value: string; // 選択されたものを管理する値（IDなど）
}

interface Mention {
  id: string;
  display: string;
  value: string;
}

interface MentionTextFieldHandle {
  focus: () => void;
  blur: () => void;
  getEditor: () => Editor | null;
}
```

## UI 要件

- **トリガー認識**: 行の先頭またはスペースの後に@を入力すると候補が表示
- **メンション表示**: 選択されたメンションは通常のテキストと異なるスタイルで表示
- **一体削除**: メンション部分は削除時に丸ごと削除される
- **柔軟な配置**: メンションは文中の好きな位置に挿入可能
- **複数行対応**: 行数に応じて自動的に高さが調整
- **IME 対応**: 日本語 IME の動作を邪魔しない

## 技術仕様

- **ベースライブラリ**: Tiptap (ProseMirror)
- **UI フレームワーク**: Material-UI v5
- **言語**: TypeScript
- **サジェスト表示**: Tippy.js

## カスタマイズ

### スタイルのカスタマイズ

メンション部分のスタイルは以下の CSS クラスでカスタマイズできます：

```css
.mention {
  background-color: #1976d2;
  color: white;
  padding: 2px 6px;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 500;
}
```

### カスタムトリガー文字

`#`や`!`など、@以外の文字をトリガーとして使用できます：

```tsx
<MentionTextField
  triggerChar="#"
  // ... other props
/>
```

## トラブルシューティング

### 依存関係エラー

必要なパッケージがすべてインストールされていることを確認してください：

```bash
npm install @tiptap/react @tiptap/core @tiptap/starter-kit @tiptap/extension-mention @tiptap/suggestion tippy.js
```

### TypeScript エラー

型定義を正しく import していることを確認してください：

```tsx
import type {
  Suggestion,
  Mention,
  MentionTextFieldHandle,
} from "./components/MentionTextField";
```

## ライセンス

MIT License

## 貢献

プルリクエストや問題報告は歓迎します。
