import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  TextField,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Popper,
  Box,
  styled,
} from "@mui/material";
import type { MentionTextFieldProps, Suggestion } from "./types";

const StyledMentionContainer = styled(Box)(({ theme }) => ({
  position: "relative",
  "& .mention-highlight": {
    backgroundColor: theme.palette.primary.light,
    color: theme.palette.primary.contrastText,
    padding: "2px 4px",
    borderRadius: "4px",
    display: "inline-block",
    margin: "0 2px",
    fontWeight: 500,
  },
}));

const SuggestionPopper = styled(Popper)(({ theme }) => ({
  zIndex: theme.zIndex.modal,
  "& .MuiPaper-root": {
    maxHeight: "200px",
    overflow: "auto",
    minWidth: "200px",
  },
}));

export const MentionTextField: React.FC<MentionTextFieldProps> = ({
  triggerChar = "@",
  onChangeTarget,
  suggestions = [],
  onMentionSelect,
  mentions = [],
  value = "",
  onChange,
  placeholder,
  multiline = false,
  rows,
  maxRows,
  disabled = false,
  error = false,
  helperText,
  label,
  variant = "outlined",
  fullWidth = false,
  size = "medium",
}) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [currentQuery, setCurrentQuery] = useState("");
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const [mentionStartIndex, setMentionStartIndex] = useState(-1);
  const [isComposing, setIsComposing] = useState(false);

  const textFieldRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // カーソル位置を取得する関数
  const getCursorPosition = useCallback((): number => {
    if (!textFieldRef.current) {
      console.log("textFieldRef.current is null");
      return 0;
    }
    const pos = textFieldRef.current.selectionStart || 0;
    console.log("Current cursor position:", pos);
    return pos;
  }, []);

  // カーソル位置を設定する関数
  const setCursorPosition = useCallback((position: number) => {
    if (!textFieldRef.current) return;
    textFieldRef.current.setSelectionRange(position, position);
    textFieldRef.current.focus();
  }, []);

  // メンション候補を表示するかどうかを判定
  const checkForMention = useCallback(
    (text: string, cursorPos: number) => {
      console.log("checkForMention called:", {
        text,
        cursorPos,
        isComposing,
        triggerChar,
      });

      if (isComposing) {
        console.log("Skipping because isComposing is true");
        return;
      }

      const beforeCursor = text.substring(0, cursorPos);
      const triggerIndex = beforeCursor.lastIndexOf(triggerChar);

      console.log("Trigger analysis:", { beforeCursor, triggerIndex });

      if (triggerIndex === -1) {
        console.log("No trigger found");
        setShowSuggestions(false);
        return;
      }

      // トリガー文字の前が行の先頭またはスペースかチェック
      const charBeforeTrigger =
        triggerIndex > 0 ? beforeCursor[triggerIndex - 1] : " ";
      console.log("Character before trigger:", {
        charBeforeTrigger,
        triggerIndex,
      });

      if (charBeforeTrigger !== " " && triggerIndex !== 0) {
        console.log("Invalid trigger position");
        setShowSuggestions(false);
        return;
      }

      // トリガー文字から現在位置までの文字列を取得
      const query = beforeCursor.substring(triggerIndex + 1);
      console.log("Query extracted:", query);

      // スペースが含まれていたらメンション候補を閉じる
      if (query.includes(" ") || query.includes("\n")) {
        console.log("Query contains space or newline");
        setShowSuggestions(false);
        return;
      }

      console.log("Showing suggestions for query:", query);
      setCurrentQuery(query);
      setMentionStartIndex(triggerIndex);
      setShowSuggestions(true);
      setSuggestionIndex(0);

      if (onChangeTarget) {
        onChangeTarget(query);
      }
    },
    [triggerChar, onChangeTarget, isComposing]
  );

  // テキスト変更ハンドラー
  const handleTextChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = event.target.value;
      console.log("Text changed:", newValue);

      if (onChange) {
        onChange(newValue);
      }

      // メンション候補の表示をチェック（即座に実行）
      if (textFieldRef.current) {
        const cursorPos = textFieldRef.current.selectionStart || 0;
        console.log("Checking mention at cursor:", cursorPos);
        checkForMention(newValue, cursorPos);
      }
    },
    [onChange, checkForMention]
  );

  // キーダウンハンドラー
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (isComposing && event.key === "Enter") {
        // IME入力中のEnterは無視
        event.preventDefault();
        return;
      }

      if (showSuggestions && suggestions.length > 0) {
        switch (event.key) {
          case "ArrowDown":
            event.preventDefault();
            setSuggestionIndex((prev) =>
              prev < suggestions.length - 1 ? prev + 1 : 0
            );
            break;
          case "ArrowUp":
            event.preventDefault();
            setSuggestionIndex((prev) =>
              prev > 0 ? prev - 1 : suggestions.length - 1
            );
            break;
          case "Enter":
            event.preventDefault();
            if (suggestions[suggestionIndex]) {
              handleMentionSelect(suggestions[suggestionIndex]);
            }
            break;
          case "Escape":
            event.preventDefault();
            setShowSuggestions(false);
            break;
        }
      }

      // バックスペースでメンションを削除
      if (event.key === "Backspace") {
        const cursorPos = getCursorPosition();
        const mentionToDelete = mentions.find(
          (mention) =>
            cursorPos > mention.startIndex && cursorPos <= mention.endIndex
        );

        if (mentionToDelete) {
          event.preventDefault();
          const newValue =
            value.substring(0, mentionToDelete.startIndex) +
            value.substring(mentionToDelete.endIndex);
          if (onChange) {
            onChange(newValue);
          }
          setTimeout(() => {
            setCursorPosition(mentionToDelete.startIndex);
          }, 0);
        }
      }
    },
    [
      showSuggestions,
      suggestions,
      suggestionIndex,
      mentions,
      value,
      onChange,
      getCursorPosition,
      setCursorPosition,
      isComposing,
    ]
  );

  // メンション選択ハンドラー
  const handleMentionSelect = useCallback(
    (suggestion: Suggestion) => {
      if (mentionStartIndex === -1) return;

      const beforeMention = value.substring(0, mentionStartIndex);
      const afterMention = value.substring(
        mentionStartIndex + currentQuery.length + 1
      );
      const mentionText = `${triggerChar}${suggestion.display}`;
      const newValue = beforeMention + mentionText + afterMention;

      if (onChange) {
        onChange(newValue);
      }

      if (onMentionSelect) {
        onMentionSelect(suggestion);
      }

      setShowSuggestions(false);
      setCurrentQuery("");
      setMentionStartIndex(-1);

      // カーソルをメンション後に移動
      setTimeout(() => {
        setCursorPosition(mentionStartIndex + mentionText.length);
      }, 0);
    },
    [
      value,
      mentionStartIndex,
      currentQuery,
      triggerChar,
      onChange,
      onMentionSelect,
      setCursorPosition,
    ]
  );

  // 候補クリックハンドラー
  const handleSuggestionClick = useCallback(
    (suggestion: Suggestion) => {
      handleMentionSelect(suggestion);
    },
    [handleMentionSelect]
  );

  // IME関連のハンドラー
  const handleCompositionStart = useCallback(() => {
    setIsComposing(true);
  }, []);

  const handleCompositionEnd = useCallback(() => {
    setIsComposing(false);
    // IME終了後にメンション候補をチェック
    setTimeout(() => {
      checkForMention(value, getCursorPosition());
    }, 0);
  }, [checkForMention, value, getCursorPosition]);

  // カーソル位置変更時の処理
  const handleSelectionChange = useCallback(() => {
    if (!showSuggestions) return;

    const cursorPos = getCursorPosition();
    if (mentionStartIndex === -1 || cursorPos < mentionStartIndex) {
      setShowSuggestions(false);
    }
  }, [showSuggestions, getCursorPosition, mentionStartIndex]);

  // クリックまたはキーボード操作での選択変更を監視
  useEffect(() => {
    const textField = textFieldRef.current;
    if (!textField) return;

    const handleSelectionChangeEvent = () => {
      setTimeout(handleSelectionChange, 0);
    };

    textField.addEventListener("click", handleSelectionChangeEvent);
    textField.addEventListener("keyup", handleSelectionChangeEvent);

    return () => {
      textField.removeEventListener("click", handleSelectionChangeEvent);
      textField.removeEventListener("keyup", handleSelectionChangeEvent);
    };
  }, [handleSelectionChange]);

  return (
    <StyledMentionContainer ref={containerRef}>
      <TextField
        inputRef={textFieldRef}
        value={value}
        onChange={handleTextChange}
        onKeyDown={handleKeyDown}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        placeholder={placeholder}
        multiline={multiline}
        rows={rows}
        maxRows={maxRows}
        disabled={disabled}
        error={error}
        helperText={helperText}
        label={label}
        variant={variant}
        fullWidth={fullWidth}
        size={size}
        inputProps={{
          style: { fontFamily: "inherit" },
        }}
      />

      <SuggestionPopper
        open={showSuggestions && suggestions.length > 0}
        anchorEl={containerRef.current}
        placement="bottom-start"
        modifiers={[
          {
            name: "offset",
            options: {
              offset: [0, 4],
            },
          },
        ]}
      >
        <Paper elevation={3}>
          <List dense>
            {suggestions.map((suggestion, index) => (
              <ListItem key={suggestion.value} disablePadding>
                <ListItemButton
                  selected={index === suggestionIndex}
                  onClick={() => handleSuggestionClick(suggestion)}
                  sx={{
                    "&.Mui-selected": {
                      backgroundColor: "primary.main",
                      color: "primary.contrastText",
                      "&:hover": {
                        backgroundColor: "primary.dark",
                      },
                    },
                  }}
                >
                  <ListItemText primary={suggestion.display} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Paper>
      </SuggestionPopper>
    </StyledMentionContainer>
  );
};
