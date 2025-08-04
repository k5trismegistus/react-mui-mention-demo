import React from "react";
import { Box, Chip } from "@mui/material";
import type { Mention } from "./types";

interface MentionDisplayProps {
  text: string;
  mentions: Mention[];
  triggerChar?: string;
}

/**
 * テキスト内のメンション部分をハイライト表示するコンポーネント
 * 将来的な拡張用として提供
 */
export const MentionDisplay: React.FC<MentionDisplayProps> = ({
  text,
  mentions,
  triggerChar = "@",
}) => {
  // メンション位置でテキストを分割してレンダリング
  const renderTextWithMentions = () => {
    if (mentions.length === 0) {
      return text;
    }

    // メンションを位置でソート
    const sortedMentions = [...mentions].sort(
      (a, b) => a.startIndex - b.startIndex
    );
    const parts = [];
    let lastIndex = 0;

    sortedMentions.forEach((mention, index) => {
      // メンション前のテキスト
      if (mention.startIndex > lastIndex) {
        parts.push(
          <span key={`text-${index}`}>
            {text.substring(lastIndex, mention.startIndex)}
          </span>
        );
      }

      // メンション部分
      parts.push(
        <Chip
          key={`mention-${mention.id}`}
          label={`${triggerChar}${mention.display}`}
          size="small"
          color="primary"
          variant="filled"
          sx={{
            mx: 0.5,
            height: "auto",
            "& .MuiChip-label": {
              px: 1,
              py: 0.25,
            },
          }}
        />
      );

      lastIndex = mention.endIndex;
    });

    // 最後のメンション以降のテキスト
    if (lastIndex < text.length) {
      parts.push(<span key="text-end">{text.substring(lastIndex)}</span>);
    }

    return parts;
  };

  return (
    <Box
      sx={{
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        lineHeight: 1.5,
      }}
    >
      {renderTextWithMentions()}
    </Box>
  );
};
