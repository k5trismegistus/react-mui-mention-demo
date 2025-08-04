import { DecoratorNode } from "lexical";
import type {
  DOMConversionMap,
  DOMConversionOutput,
  DOMExportOutput,
  EditorConfig,
  LexicalNode,
  NodeKey,
  SerializedLexicalNode,
  Spread,
} from "lexical";
import type { ReactNode } from "react";
import React from "react";
import { styled, Chip } from "@mui/material";

const StyledMentionChip = styled(Chip)(({ theme }) => ({
  backgroundColor: theme.palette.primary.light,
  color: theme.palette.primary.contrastText,
  height: "auto",
  fontSize: "inherit",
  fontWeight: 500,
  margin: "0 2px",
  "& .MuiChip-label": {
    padding: "2px 6px",
  },
}));

export type SerializedMentionNode = Spread<
  {
    display: string;
    value: string;
    type: "mention";
    version: 1;
  },
  SerializedLexicalNode
>;

export class MentionNode extends DecoratorNode<ReactNode> {
  __display: string;
  __value: string;

  static getType(): string {
    return "mention";
  }

  static clone(node: MentionNode): MentionNode {
    return new MentionNode(node.__display, node.__value, node.__key);
  }

  constructor(display: string, value: string, key?: NodeKey) {
    super(key);
    this.__display = display;
    this.__value = value;
  }

  createDOM(_config: EditorConfig): HTMLElement {
    const element = document.createElement("span");
    element.className = "mention-node";
    element.setAttribute("data-lexical-mention", "true");
    element.setAttribute("data-value", this.__value);
    return element;
  }

  updateDOM(): false {
    return false;
  }

  static importDOM(): DOMConversionMap | null {
    return {
      span: (domNode: HTMLElement) => {
        if (domNode.getAttribute("data-lexical-mention") === "true") {
          return {
            conversion: convertMentionElement,
            priority: 1,
          };
        }
        return null;
      },
    };
  }

  exportDOM(): DOMExportOutput {
    const element = document.createElement("span");
    element.className = "mention-node";
    element.setAttribute("data-lexical-mention", "true");
    element.setAttribute("data-value", this.__value);
    element.textContent = `@${this.__display}`;
    return { element };
  }

  static importJSON(serializedNode: SerializedMentionNode): MentionNode {
    const { display, value } = serializedNode;
    const node = $createMentionNode(display, value);
    return node;
  }

  exportJSON(): SerializedMentionNode {
    return {
      display: this.__display,
      value: this.__value,
      type: "mention",
      version: 1,
    };
  }

  getDisplay(): string {
    return this.__display;
  }

  getValue(): string {
    return this.__value;
  }

  setDisplay(display: string): void {
    const writable = this.getWritable();
    writable.__display = display;
  }

  setValue(value: string): void {
    const writable = this.getWritable();
    writable.__value = value;
  }

  getTextContent(): string {
    return `@${this.__display}`;
  }

  canInsertTextBefore(): boolean {
    return false;
  }

  canInsertTextAfter(): boolean {
    return false;
  }

  isInline(): boolean {
    return true;
  }

  // メンションを削除可能にする
  isKeyboardSelectable(): boolean {
    return true;
  }

  decorate(): ReactNode {
    return React.createElement(StyledMentionChip, {
      label: `@${this.__display}`,
      size: "small",
      variant: "filled",
      clickable: false,
      onDelete: undefined,
    });
  }
}

function convertMentionElement(
  domNode: HTMLElement
): DOMConversionOutput | null {
  const display = domNode.textContent?.replace("@", "") || "";
  const value = domNode.getAttribute("data-value") || "";

  if (display && value) {
    const node = $createMentionNode(display, value);
    return { node };
  }

  return null;
}

export function $createMentionNode(
  display: string,
  value: string
): MentionNode {
  return new MentionNode(display, value);
}

export function $isMentionNode(
  node: LexicalNode | null | undefined
): node is MentionNode {
  return node instanceof MentionNode;
}
