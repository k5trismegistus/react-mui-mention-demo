# MUI Mentions - React + TypeScript + Vite

このプロジェクトは、Material-UI を使用した Slack ライクなメンション機能を持つテキストボックスコンポーネントのデモアプリケーションです。

## 機能

### メンション機能付きテキストフィールド

- **トリガー文字**: デフォルトで `@` を入力すると候補が表示されます
- **リアルタイム検索**: 入力に応じて候補をフィルタリング
- **キーボード操作**: 矢印キーで選択、Enter で確定、Escape でキャンセル
- **マウス操作**: 候補をクリックして選択可能
- **日本語 IME 対応**: IME 入力との競合を回避
- **複数行対応**: multiline プロパティで複数行入力に対応
- **バックスペース削除**: メンション部分を一括削除
- **MUI インターフェース**: TextField コンポーネントのプロパティを継承

### コンポーネント仕様

```typescript
interface MentionTextFieldProps {
  triggerChar?: string; // メンション開始文字（デフォルト: '@'）
  onChangeTarget?: (query: string) => void; // 検索クエリ変更時のコールバック
  suggestions?: Suggestion[]; // 候補リスト
  onMentionSelect?: (mention: Suggestion) => void; // メンション選択時のコールバック
  mentions?: Mention[]; // 選択済みメンションリスト
  // ...その他MUI TextFieldのプロパティを継承
}

interface Suggestion {
  display: string; // 表示名
  value: string; // 内部値（ID等）
}
```

## 使用方法

```tsx
import { MentionTextField } from "./components/MentionTextField";

<MentionTextField
  value={text}
  onChange={setText}
  triggerChar="@"
  onChangeTarget={handleSearch}
  suggestions={suggestions}
  onMentionSelect={handleMentionSelect}
  mentions={mentions}
  placeholder="メッセージを入力..."
  multiline
  rows={4}
  fullWidth
/>;
```

## 開発環境

このプロジェクトは Vite を使用して React と TypeScript をセットアップしています。

### 必要要件

- Node.js 20.17.0 以上または 22.9.0 以上
- npm

### セットアップ

```bash
npm install
npm run dev
```

ブラウザで `http://localhost:5173` を開いてデモを確認できます。

## 技術スタック

- **React 18**: 最新の React フレームワーク
- **TypeScript**: 型安全な開発
- **Material-UI v7**: モダンな UI コンポーネント
- **Vite**: 高速なビルドツール
- **React Router**: ルーティング

## ライセンス

MIT License

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from "eslint-plugin-react-x";
import reactDom from "eslint-plugin-react-dom";

export default tseslint.config([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs["recommended-typescript"],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
]);
```
