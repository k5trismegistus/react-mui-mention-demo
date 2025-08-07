import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import {
  Box,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  FormControl,
  FormHelperText,
  InputLabel,
  useTheme,
} from "@mui/material";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Mention from "@tiptap/extension-mention";
import { ReactRenderer } from "@tiptap/react";
import tippy from "tippy.js";
import type { Editor, Range } from "@tiptap/core";
import type { SuggestionProps } from "@tiptap/suggestion";
import type { MentionTextFieldProps, Suggestion } from "./types";

// メンション候補を表示するコンポーネント
interface MentionListRef {
  onKeyDown: ({ event }: { event: KeyboardEvent }) => boolean;
}

const MentionList = forwardRef<MentionListRef, SuggestionProps>(
  (props, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0);
    const theme = useTheme();

    const selectItem = (index: number) => {
      const item = props.items[index];
      if (item) {
        props.command({ id: item.value, label: item.display });
      }
    };

    const upHandler = () => {
      setSelectedIndex(
        (selectedIndex + props.items.length - 1) % props.items.length
      );
    };

    const downHandler = () => {
      setSelectedIndex((selectedIndex + 1) % props.items.length);
    };

    const enterHandler = () => {
      selectItem(selectedIndex);
    };

    useEffect(() => setSelectedIndex(0), [props.items]);

    useImperativeHandle(ref, () => ({
      onKeyDown: ({ event }: { event: KeyboardEvent }) => {
        if (event.key === "ArrowUp") {
          upHandler();
          return true;
        }

        if (event.key === "ArrowDown") {
          downHandler();
          return true;
        }

        if (event.key === "Enter") {
          enterHandler();
          return true;
        }

        return false;
      },
    }));

    if (props.items.length === 0) {
      return null;
    }

    return (
      <Paper
        elevation={4}
        sx={{
          maxHeight: 200,
          overflow: "auto",
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: 1,
        }}
      >
        <List dense>
          {props.items.map((item: Suggestion, index: number) => (
            <ListItem key={item.value} disablePadding>
              <ListItemButton
                selected={index === selectedIndex}
                onClick={() => selectItem(index)}
                sx={{
                  minHeight: 40,
                  "&.Mui-selected": {
                    backgroundColor: theme.palette.primary.main,
                    color: theme.palette.primary.contrastText,
                    "&:hover": {
                      backgroundColor: theme.palette.primary.dark,
                    },
                  },
                }}
              >
                <ListItemText primary={item.display} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Paper>
    );
  }
);

MentionList.displayName = "MentionList";

export interface MentionTextFieldHandle {
  focus: () => void;
  blur: () => void;
  getEditor: () => Editor | null;
  deleteMention: (mentionId: string) => void;
}

const MentionTextField = forwardRef<
  MentionTextFieldHandle,
  MentionTextFieldProps
>(
  (
    {
      triggerChar = "@",
      onChangeTarget,
      suggestions = [],
      onMentionSelect,
      onMentionDelete,
      placeholder = "メンションを入力してください...",
      value = "",
      onChange,
      minRows = 1,
      maxRows = 10,
      disabled = false,
      error = false,
      helperText,
      label,
    },
    ref
  ) => {
    const theme = useTheme();
    const [isFocused, setIsFocused] = useState(false);
    const [currentMentions, setCurrentMentions] = useState<Set<string>>(new Set());

    const editor = useEditor({
      extensions: [
        StarterKit.configure({
          // heading, bold, italic などのリッチテキスト機能を無効化
          heading: false,
          bold: false,
          italic: false,
          strike: false,
          code: false,
          codeBlock: false,
          blockquote: false,
          horizontalRule: false,
          bulletList: false,
          orderedList: false,
          listItem: false,
        }),
        Mention.configure({
          HTMLAttributes: {
            class: "mention",
          },
          suggestion: {
            items: ({ query }: { query: string }) => {
              // onChangeTargetコールバックを呼び出し
              if (onChangeTarget) {
                onChangeTarget(query);
              }
              return suggestions.filter((item) =>
                item.display.toLowerCase().includes(query.toLowerCase())
              );
            },
            allowedPrefixes: null, // すべてのプレフィックスを許可
            render: () => {
              let component: ReactRenderer;
              let popup: any;

              return {
                onStart: (props: SuggestionProps) => {
                  component = new ReactRenderer(MentionList, {
                    props,
                    editor: props.editor,
                  });

                  if (!props.clientRect) {
                    return;
                  }

                  const instances = tippy("body", {
                    getReferenceClientRect: props.clientRect as () => DOMRect,
                    appendTo: () => document.body,
                    content: component.element,
                    showOnCreate: true,
                    interactive: true,
                    trigger: "manual",
                    placement: "bottom-start",
                    zIndex: 9999,
                  });
                  popup = Array.isArray(instances) ? instances[0] : instances;
                },
                onUpdate(props: SuggestionProps) {
                  component.updateProps(props);

                  if (!props.clientRect) {
                    return;
                  }

                  popup?.setProps({
                    getReferenceClientRect: props.clientRect as () => DOMRect,
                  });
                },
                onKeyDown(props: { event: KeyboardEvent }) {
                  if (props.event.key === "Escape") {
                    popup?.hide();
                    return true;
                  }

                  return (
                    (component.ref as MentionListRef)?.onKeyDown(props) || false
                  );
                },
                onExit() {
                  popup?.destroy();
                  component.destroy();
                },
              };
            },
            char: triggerChar,
            allowSpaces: false,
            startOfLine: false,
            command: ({
              editor,
              range,
              props,
            }: {
              editor: Editor;
              range: Range;
              props: any;
            }) => {
              const nodeAfter = editor.view.state.selection.$to.nodeAfter;
              const overrideSpace = nodeAfter?.text?.startsWith(" ");

              if (overrideSpace) {
                range.to += 1;
              }

              editor
                .chain()
                .focus()
                .insertContentAt(range, [
                  {
                    type: "mention",
                    attrs: props,
                  },
                  {
                    type: "text",
                    text: " ",
                  },
                ])
                .run();

              // 新しいメンションをトラッキングに追加
              setCurrentMentions(prev => new Set(prev).add(props.id));

              // メンション選択のコールバックを呼び出し
              if (onMentionSelect) {
                onMentionSelect({
                  id: props.id,
                  display: props.label,
                  value: props.id,
                });
              }

              // カーソルをメンション直後に配置（スペースの後）
              setTimeout(() => {
                const { state } = editor;
                const { doc } = state;
                let mentionPos = -1;
                
                doc.descendants((node, pos) => {
                  if (node.type.name === 'mention' && node.attrs.id === props.id) {
                    mentionPos = pos + node.nodeSize;
                    return false;
                  }
                  return true;
                });
                
                if (mentionPos > -1) {
                  editor.commands.setTextSelection(mentionPos);
                }
              }, 0);
            },
          },
        }),
      ],
      editorProps: {
        attributes: {
          class: "mention-editor",
          style: `
            outline: none;
            min-height: ${minRows * 1.5}rem;
            max-height: ${maxRows * 1.5}rem;
            overflow-y: auto;
            padding: 8px 14px;
            font-size: 1rem;
            font-family: inherit;
            line-height: 1.5;
          `,
        },
        handleKeyDown: (_view, event) => {
          // IME入力中の処理を適切にハンドル
          if (event.isComposing || event.keyCode === 229) {
            return false;
          }
          return false;
        },
      },
      onUpdate: ({ editor }) => {
        const text = editor.getText();
        if (onChange) {
          onChange(text);
        }
        
        // エディタ内の現在のメンションを取得
        const newMentions = new Set<string>();
        const { doc } = editor.state;
        
        doc.descendants((node) => {
          if (node.type.name === 'mention') {
            newMentions.add(node.attrs.id);
          }
          return true;
        });
        
        // 削除されたメンションを検知
        if (onMentionDelete) {
          currentMentions.forEach((mentionId) => {
            if (!newMentions.has(mentionId)) {
              // このメンションが削除された
              // メンション情報を再構成してコールバックを呼ぶ
              onMentionDelete({
                id: mentionId,
                display: '', // 削除されたので表示名は不明
                value: mentionId,
              });
            }
          });
        }
        
        // 現在のメンション状態を更新
        setCurrentMentions(newMentions);
      },
      onFocus: () => setIsFocused(true),
      onBlur: () => setIsFocused(false),
    });

    // エディタの内容を外部のvalueと同期
    useEffect(() => {
      if (editor && value !== undefined && value !== editor.getText()) {
        const currentSelection = editor.state.selection;
        editor.commands.setContent(value);
        // フォーカスを維持するために選択状態を復元
        if (currentSelection) {
          editor.commands.setTextSelection(currentSelection.from);
        }
      }
    }, [editor, value]);

    useImperativeHandle(ref, () => ({
      focus: () => editor?.commands.focus(),
      blur: () => editor?.commands.blur(),
      getEditor: () => editor,
      deleteMention: (mentionId: string) => {
        if (!editor) return;
        
        // エディタの内容からメンションノードを削除
        const { state } = editor;
        const { doc } = state;
        let tr = state.tr;
        
        doc.descendants((node, pos) => {
          if (node.type.name === 'mention' && node.attrs.id === mentionId) {
            // メンション全体を削除
            tr = tr.delete(pos, pos + node.nodeSize);
            
            // コールバックを呼び出し
            if (onMentionDelete) {
              onMentionDelete({
                id: node.attrs.id,
                display: node.attrs.label,
                value: node.attrs.id,
              });
            }
            return false; // 最初のマッチのみ削除
          }
          return true;
        });
        
        if (tr.docChanged) {
          editor.view.dispatch(tr);
        }
      },
    }));

    const borderColor = error
      ? theme.palette.error.main
      : isFocused
      ? theme.palette.primary.main
      : theme.palette.divider;

    return (
      <FormControl fullWidth error={error} disabled={disabled}>
        {label && <InputLabel shrink>{label}</InputLabel>}
        <Box
          sx={{
            border: `1px solid ${borderColor}`,
            borderRadius: 1,
            backgroundColor: disabled
              ? theme.palette.action.disabledBackground
              : "transparent",
            transition: "border-color 0.2s",
            marginTop: label ? 2 : 0,
            "&:hover": {
              borderColor: disabled
                ? undefined
                : error
                ? theme.palette.error.main
                : theme.palette.text.primary,
            },
            "& .mention": {
              backgroundColor: theme.palette.primary.main,
              color: theme.palette.primary.contrastText,
              padding: "2px 6px",
              borderRadius: "12px",
              fontSize: "0.875rem",
              fontWeight: 500,
              textDecoration: "none",
              display: "inline-block",
              margin: "0 1px",
            },
            "& .mention-editor": {
              "&::placeholder": {
                color: theme.palette.text.secondary,
                opacity: 1,
              },
              "&:empty::before": {
                content: `"${placeholder}"`,
                color: theme.palette.text.secondary,
                opacity: 0.6,
                pointerEvents: "none",
              },
            },
          }}
        >
          <EditorContent editor={editor} />
        </Box>
        {helperText && <FormHelperText>{helperText}</FormHelperText>}
      </FormControl>
    );
  }
);

MentionTextField.displayName = "MentionTextField";

export default MentionTextField;
