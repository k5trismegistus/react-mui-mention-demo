import { useState } from "react";
import {
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Box,
  Chip,
  Container,
  Stack,
} from "@mui/material";
import { Code, Speed, Security } from "@mui/icons-material";
import { MentionTextField } from "../components/MentionTextField";
import type { Suggestion, Mention } from "../components/MentionTextField";

const Home: React.FC = () => {
  // サンプルユーザーデータ
  const sampleUsers: Suggestion[] = [
    { display: "田中太郎", value: "user-1" },
    { display: "山田花子", value: "user-2" },
    { display: "佐藤次郎", value: "user-3" },
    { display: "鈴木美咲", value: "user-4" },
    { display: "高橋健太", value: "user-5" },
    { display: "渡辺さくら", value: "user-6" },
  ];

  const [suggestions, setSuggestions] = useState<Suggestion[]>(sampleUsers);
  const [mentions, setMentions] = useState<Mention[]>([]);
  const [textValue, setTextValue] = useState("");

  const handleChangeTarget = (query: string) => {
    // クエリに基づいてサジェストを絞り込み
    const filtered = sampleUsers.filter((user) =>
      user.display.toLowerCase().includes(query.toLowerCase())
    );
    setSuggestions(filtered);
  };

  const handleMentionSelect = (mention: Mention) => {
    setMentions((prev) => [...prev, mention]);
  };

  const handleMentionDeleteFromEditor = (mention: Mention) => {
    // エディタからメンションが削除されたときに、リストからも削除
    setMentions((prev) => prev.filter(m => m.value !== mention.value));
  };

  const features = [
    {
      icon: <Code color="primary" />,
      title: "Modern React",
      description:
        "Built with React 18, TypeScript, and latest best practices for robust development.",
      tags: ["React 18", "TypeScript", "Hooks"],
    },
    {
      icon: <Speed color="primary" />,
      title: "Fast Build",
      description:
        "Powered by Vite for lightning-fast development and optimized production builds.",
      tags: ["Vite", "HMR", "ESBuild"],
    },
    {
      icon: <Security color="primary" />,
      title: "Type Safe",
      description:
        "Full TypeScript support with strict type checking for better code quality.",
      tags: ["TypeScript", "Type Safety", "IntelliSense"],
    },
  ];

  return (
    <Container maxWidth="lg">
      <Paper
        sx={{
          p: 4,
          mb: 4,
          background: "linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)",
          color: "white",
        }}
      >
        <Typography variant="h2" component="h1" gutterBottom>
          MUI Mention TextField Demo
        </Typography>
        <Typography variant="h5" component="h2" sx={{ mb: 3 }}>
          Slackのようなメンション機能付きテキストフィールド
        </Typography>
        <Button
          variant="contained"
          size="large"
          sx={{
            backgroundColor: "white",
            color: "primary.main",
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.9)",
            },
          }}
        >
          Try It Below
        </Button>
      </Paper>

      {/* メンションコンポーネントデモ */}
      <Paper sx={{ p: 4, mb: 4 }}>
        <Typography variant="h4" component="h2" gutterBottom>
          メンションテキストフィールド
        </Typography>
        <Typography variant="body1" sx={{ mb: 3 }}>
          「@」を入力してユーザーをメンションしてみてください。
        </Typography>

        <MentionTextField
          triggerChar="@"
          onChangeTarget={handleChangeTarget}
          suggestions={suggestions}
          onMentionSelect={handleMentionSelect}
          onMentionDelete={handleMentionDeleteFromEditor}
          placeholder="@を入力してユーザーをメンションしてください..."
          value={textValue}
          onChange={setTextValue}
          label="メッセージ"
          minRows={3}
          maxRows={8}
        />

        {/* デバッグ情報 */}
        <Stack spacing={2} sx={{ mt: 3 }}>
          <Box>
            <Typography variant="h6" gutterBottom>
              入力テキスト:
            </Typography>
            <Paper sx={{ p: 2, backgroundColor: "grey.50" }}>
              <Typography
                variant="body2"
                component="pre"
                sx={{ whiteSpace: "pre-wrap" }}
              >
                {textValue || "(まだテキストが入力されていません)"}
              </Typography>
            </Paper>
          </Box>

          <Box>
            <Typography variant="h6" gutterBottom>
              選択されたメンション:
            </Typography>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
              {mentions.length > 0 ? (
                mentions.map((mention, index) => (
                  <Chip
                    key={`${mention.value}-${index}`}
                    label={`@${mention.display}`}
                    color="primary"
                    variant="filled"
                  />
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">
                  まだメンションが選択されていません
                </Typography>
              )}
            </Box>
          </Box>
        </Stack>
      </Paper>

      <Typography variant="h4" component="h2" gutterBottom sx={{ mb: 3 }}>
        Features
      </Typography>

      <Grid container spacing={3}>
        {features.map((feature, index) => (
          <Grid key={index} size={{ xs: 12, md: 4 }}>
            <Card
              sx={{ height: "100%", display: "flex", flexDirection: "column" }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                  {feature.icon}
                  <Typography variant="h6" component="h3" sx={{ ml: 1 }}>
                    {feature.title}
                  </Typography>
                </Box>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2 }}
                >
                  {feature.description}
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                  {feature.tags.map((tag) => (
                    <Chip
                      key={tag}
                      label={tag}
                      size="small"
                      variant="outlined"
                    />
                  ))}
                </Box>
              </CardContent>
              <CardActions>
                <Button size="small">Learn More</Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 4, p: 3, backgroundColor: "grey.50", borderRadius: 2 }}>
        <Typography variant="h6" gutterBottom>
          メンション機能の特徴
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          このMentionTextFieldコンポーネントには以下の機能が含まれています:
        </Typography>
        <Box component="ul" sx={{ pl: 2 }}>
          <Typography component="li" variant="body2">
            @ トリガーでユーザーサジェスト表示
          </Typography>
          <Typography component="li" variant="body2">
            矢印キーとEnterキーでの選択操作
          </Typography>
          <Typography component="li" variant="body2">
            メンション部分の一体削除
          </Typography>
          <Typography component="li" variant="body2">
            複数行対応と自動高さ調整
          </Typography>
          <Typography component="li" variant="body2">
            日本語IME対応
          </Typography>
          <Typography component="li" variant="body2">
            Material-UIテーマとの統合
          </Typography>
        </Box>
      </Box>
    </Container>
  );
};

export default Home;
