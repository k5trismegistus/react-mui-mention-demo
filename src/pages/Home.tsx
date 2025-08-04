import React, { useState, useCallback } from "react";
import {
  Typography,
  Paper,
  Box,
  Container,
  Card,
  CardContent,
  Chip,
  Stack,
} from "@mui/material";
import { MentionTextField } from "../components/MentionTextField";
import type { Suggestion, Mention } from "../components/MentionTextField";

const Home: React.FC = () => {
  const [text, setText] = useState("");
  const [mentions, setMentions] = useState<Mention[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);

  // サンプルユーザーデータ
  const users = [
    { display: "田中太郎", value: "tanaka_taro" },
    { display: "佐藤花子", value: "sato_hanako" },
    { display: "鈴木一郎", value: "suzuki_ichiro" },
    { display: "高橋美咲", value: "takahashi_misaki" },
    { display: "渡辺健太", value: "watanabe_kenta" },
    { display: "伊藤真理", value: "ito_mari" },
    { display: "山田和明", value: "yamada_kazuaki" },
    { display: "中村麻衣", value: "nakamura_mai" },
  ];

  // メンション候補の検索
  const handleChangeTarget = useCallback((query: string) => {
    console.log("handleChangeTarget called with query:", query);
    const filteredUsers = users.filter(
      (user) =>
        user.display.toLowerCase().includes(query.toLowerCase()) ||
        user.value.toLowerCase().includes(query.toLowerCase())
    );
    console.log("Filtered users:", filteredUsers);
    setSuggestions(filteredUsers);
  }, []);

  // メンション選択時の処理
  const handleMentionSelect = useCallback((suggestion: Suggestion) => {
    const newMention: Mention = {
      id: `mention_${Date.now()}`,
      display: suggestion.display,
      value: suggestion.value,
      startIndex: 0, // 実際の実装では正確な位置を計算
      endIndex: 0,
    };
    setMentions((prev) => [...prev, newMention]);
    console.log("メンション選択:", suggestion);
  }, []);

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Paper
          sx={{
            p: 4,
            mb: 4,
            background: "linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)",
            color: "white",
          }}
        >
          <Typography variant="h3" component="h1" gutterBottom>
            メンション機能デモ
          </Typography>
          <Typography variant="h6">
            Slackのようなメンション機能を試してみてください
          </Typography>
        </Paper>

        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              メッセージを入力
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              @ を入力してユーザーをメンションしてみてください
            </Typography>

            {/* デバッグ情報 */}
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mb: 1, display: "block" }}
            >
              候補数: {suggestions.length} | テキスト長: {text.length}
            </Typography>

            <MentionTextField
              value={text}
              onChange={setText}
              triggerChar="@"
              onChangeTarget={handleChangeTarget}
              suggestions={suggestions}
              onMentionSelect={handleMentionSelect}
              mentions={mentions}
              placeholder="メッセージを入力... (@でメンション)"
              multiline
              rows={4}
              fullWidth
              variant="outlined"
              label="メッセージ"
            />
          </CardContent>
        </Card>

        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              入力内容
            </Typography>
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                minHeight: 60,
                backgroundColor: "grey.50",
                whiteSpace: "pre-wrap",
                fontFamily: "monospace",
              }}
            >
              {text || "（まだ入力されていません）"}
            </Paper>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              選択されたメンション
            </Typography>
            {mentions.length > 0 ? (
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {mentions.map((mention) => (
                  <Chip
                    key={mention.id}
                    label={`@${mention.display}`}
                    color="primary"
                    variant="outlined"
                    size="small"
                  />
                ))}
              </Stack>
            ) : (
              <Typography color="text.secondary">
                まだメンションが選択されていません
              </Typography>
            )}
          </CardContent>
        </Card>

        <Paper sx={{ p: 3, mt: 4, backgroundColor: "grey.50" }}>
          <Typography variant="h6" gutterBottom>
            使い方
          </Typography>
          <Typography component="div" variant="body2">
            <ul>
              <li>
                テキストボックスで @ を入力すると、ユーザー候補が表示されます
              </li>
              <li>矢印キーで候補を選択、Enterキーで確定できます</li>
              <li>候補をクリックして選択することもできます</li>
              <li>メンションされた部分は特別なスタイルで表示されます</li>
              <li>バックスペースでメンションを丸ごと削除できます</li>
            </ul>
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default Home;
