import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  $createTextNode,
  $getRoot,
  $getSelection,
  $isRangeSelection,
  TextNode,
  KEY_DOWN_COMMAND,
  COMMAND_PRIORITY_HIGH,
} from "lexical";
import type { EditorState } from "lexical";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { PlainTextPlugin } from "@lexical/react/LexicalPlainTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { $createMentionNode, MentionNode } from "./MentionNode";
import {
  Box,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Popper,
  styled,
  FormControl,
  InputLabel,
  FormHelperText,
} from "@mui/material";
import type { MentionTextFieldProps, Suggestion } from "./types";

const StyledEditorContainer = styled(Box)(({ theme }) => ({
  position: "relative",
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: theme.shape.borderRadius,
  minHeight: "56px",
  padding: "16.5px 14px",
  cursor: "text",
  "&:hover": {
    borderColor: theme.palette.text.primary,
  },
  "&:focus-within": {
    borderColor: theme.palette.primary.main,
    borderWidth: "2px",
    padding: "15.5px 13px",
  },
}));

const StyledContentEditable = styled(ContentEditable)(({ theme }) => ({
  outline: "none",
  fontSize: "1rem",
  fontFamily: theme.typography.fontFamily,
  lineHeight: 1.4375,
  minHeight: "1.4375em",
  color: theme.palette.text.primary,
  "&[data-placeholder]::before": {
    content: "attr(data-placeholder)",
    color: theme.palette.text.secondary,
    position: "absolute",
    pointerEvents: "none",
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

interface MentionPluginProps {
  triggerChar: string;
  onChangeTarget?: (query: string) => void;
  suggestions: Suggestion[];
  onMentionSelect?: (mention: Suggestion) => void;
  anchorEl: HTMLElement | null;
}

function MentionPlugin({
  triggerChar,
  onChangeTarget,
  suggestions,
  onMentionSelect,
  anchorEl,
}: MentionPluginProps) {
  const [editor] = useLexicalComposerContext();
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const [mentionStartOffset, setMentionStartOffset] = useState(-1);
  const [isComposing, setIsComposing] = useState(false);

  const checkForMention = useCallback(
    (editorState: EditorState) => {
      if (isComposing) return;

      editorState.read(() => {
        const selection = $getSelection();
        if (!$isRangeSelection(selection) || !selection.isCollapsed()) {
          setShowSuggestions(false);
          return;
        }

        const anchor = selection.anchor;
        const anchorNode = anchor.getNode();

        if (!(anchorNode instanceof TextNode)) {
          setShowSuggestions(false);
          return;
        }

        const textContent = anchorNode.getTextContent();
        const offset = anchor.offset;

        // カーソル位置より前のテキストを取得
        const beforeCursor = textContent.substring(0, offset);
        const triggerIndex = beforeCursor.lastIndexOf(triggerChar);

        if (triggerIndex === -1) {
          setShowSuggestions(false);
          return;
        }

        // トリガー文字の前が行の先頭またはスペースかチェック
        const charBeforeTrigger =
          triggerIndex > 0 ? beforeCursor[triggerIndex - 1] : " ";
        if (charBeforeTrigger !== " " && triggerIndex !== 0) {
          setShowSuggestions(false);
          return;
        }

        // トリガー文字から現在位置までの文字列を取得
        const query = beforeCursor.substring(triggerIndex + 1);

        // スペースが含まれていたらメンション候補を閉じる
        if (query.includes(" ") || query.includes("\n")) {
          setShowSuggestions(false);
          return;
        }

        setMentionStartOffset(triggerIndex);
        setShowSuggestions(true);
        setSuggestionIndex(0);

        if (onChangeTarget) {
          onChangeTarget(query);
        }
      });
    },
    [triggerChar, onChangeTarget, isComposing]
  );

  const handleMentionSelect = useCallback(
    (suggestion: Suggestion) => {
      editor.update(() => {
        const selection = $getSelection();
        if (!$isRangeSelection(selection)) return;

        const anchor = selection.anchor;
        const anchorNode = anchor.getNode();

        if (!(anchorNode instanceof TextNode)) return;

        const textContent = anchorNode.getTextContent();
        const offset = anchor.offset;

        // メンション部分を削除してメンションノードを挿入
        const beforeMention = textContent.substring(0, mentionStartOffset);
        const afterMention = textContent.substring(offset);

        // テキストノードを分割
        const beforeTextNode = $createTextNode(beforeMention);
        const afterTextNode = $createTextNode(afterMention);
        const mentionNode = $createMentionNode(
          suggestion.display,
          suggestion.value
        );

        // ノードを置き換え
        anchorNode.replace(beforeTextNode);
        beforeTextNode.insertAfter(mentionNode);
        mentionNode.insertAfter(afterTextNode);

        // カーソルをメンション後に移動
        afterTextNode.select(0, 0);
      });

      if (onMentionSelect) {
        onMentionSelect(suggestion);
      }

      setShowSuggestions(false);
      setMentionStartOffset(-1);
    },
    [editor, mentionStartOffset, onMentionSelect]
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (isComposing && event.key === "Enter") {
        // IME入力中のEnterは無視
        event.preventDefault();
        return true;
      }

      if (showSuggestions && suggestions.length > 0) {
        switch (event.key) {
          case "ArrowDown":
            event.preventDefault();
            setSuggestionIndex((prev) =>
              prev < suggestions.length - 1 ? prev + 1 : 0
            );
            return true;
          case "ArrowUp":
            event.preventDefault();
            setSuggestionIndex((prev) =>
              prev > 0 ? prev - 1 : suggestions.length - 1
            );
            return true;
          case "Enter":
            event.preventDefault();
            if (suggestions[suggestionIndex]) {
              handleMentionSelect(suggestions[suggestionIndex]);
            }
            return true;
          case "Escape":
            event.preventDefault();
            setShowSuggestions(false);
            return true;
        }
      }

      // バックスペースでメンションを削除
      if (event.key === "Backspace") {
        return editor.getEditorState().read(() => {
          const selection = $getSelection();
          if (!$isRangeSelection(selection) || !selection.isCollapsed()) {
            return false;
          }

          const anchor = selection.anchor;
          const anchorNode = anchor.getNode();

          // メンションノードの直後にいる場合、メンション全体を削除
          if (anchor.offset === 0) {
            const previousSibling = anchorNode.getPreviousSibling();
            if (previousSibling && previousSibling instanceof MentionNode) {
              editor.update(() => {
                previousSibling.remove();
              });
              event.preventDefault();
              return true;
            }
          }

          return false;
        });
      }

      return false;
    },
    [
      editor,
      showSuggestions,
      suggestions,
      suggestionIndex,
      handleMentionSelect,
      isComposing,
    ]
  );

  // IME関連のハンドラー
  useEffect(() => {
    const handleCompositionStart = () => setIsComposing(true);
    const handleCompositionEnd = () => {
      setIsComposing(false);
      // IME終了後にメンション候補をチェック
      setTimeout(() => {
        checkForMention(editor.getEditorState());
      }, 0);
    };

    const rootElement = editor.getRootElement();
    if (rootElement) {
      rootElement.addEventListener("compositionstart", handleCompositionStart);
      rootElement.addEventListener("compositionend", handleCompositionEnd);

      return () => {
        rootElement.removeEventListener(
          "compositionstart",
          handleCompositionStart
        );
        rootElement.removeEventListener("compositionend", handleCompositionEnd);
      };
    }
  }, [editor, checkForMention]);

  useEffect(() => {
    return editor.registerCommand(
      KEY_DOWN_COMMAND,
      handleKeyDown,
      COMMAND_PRIORITY_HIGH
    );
  }, [editor, handleKeyDown]);

  return (
    <>
      <OnChangePlugin onChange={checkForMention} />
      <SuggestionPopper
        open={showSuggestions && suggestions.length > 0}
        anchorEl={anchorEl}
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
                  onClick={() => handleMentionSelect(suggestion)}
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
    </>
  );
}

export const LexicalMentionTextField: React.FC<MentionTextFieldProps> = ({
  triggerChar = "@",
  onChangeTarget,
  suggestions = [],
  onMentionSelect,
  onChange,
  placeholder,
  disabled = false,
  error = false,
  helperText,
  label,
  variant = "outlined",
  fullWidth = false,
  size = "medium",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  const initialConfig = {
    namespace: "MentionTextField",
    nodes: [MentionNode],
    onError: (error: Error) => {
      console.error("Lexical error:", error);
    },
    editable: !disabled,
  };

  const handleEditorChange = useCallback(
    (editorState: EditorState) => {
      editorState.read(() => {
        const root = $getRoot();
        const textContent = root.getTextContent();

        if (onChange) {
          onChange(textContent);
        }
      });
    },
    [onChange]
  );

  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
  }, []);

  return (
    <FormControl
      variant={variant}
      error={error}
      fullWidth={fullWidth}
      size={size}
      disabled={disabled}
    >
      {label && <InputLabel>{label}</InputLabel>}
      <Box ref={containerRef}>
        <LexicalComposer initialConfig={initialConfig}>
          <StyledEditorContainer
            sx={{
              borderColor: error
                ? "error.main"
                : isFocused
                ? "primary.main"
                : "divider",
              borderWidth: isFocused ? 2 : 1,
              padding: isFocused ? "15.5px 13px" : "16.5px 14px",
            }}
            onFocus={handleFocus}
            onBlur={handleBlur}
          >
            <PlainTextPlugin
              contentEditable={
                <StyledContentEditable
                  data-placeholder={placeholder}
                  aria-label={label || "Enter text..."}
                />
              }
              placeholder={null}
              ErrorBoundary={LexicalErrorBoundary}
            />
            <HistoryPlugin />
            <OnChangePlugin onChange={handleEditorChange} />
            <MentionPlugin
              triggerChar={triggerChar}
              onChangeTarget={onChangeTarget}
              suggestions={suggestions}
              onMentionSelect={onMentionSelect}
              anchorEl={containerRef.current}
            />
          </StyledEditorContainer>
        </LexicalComposer>
      </Box>
      {helperText && <FormHelperText>{helperText}</FormHelperText>}
    </FormControl>
  );
};
