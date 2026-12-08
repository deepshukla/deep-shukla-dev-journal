import React, { useMemo } from 'react';
import { marked, type Token, type Tokens } from 'marked';
import { slugifyHeading } from '../content/journalLoader';
import type { IdeTheme } from '../types/workspace';
import { CodeBlock } from './CodeBlock';

interface MarkdownRendererProps {
  markdown: string;
  theme: IdeTheme;
  onCopyNotify?: (msg: string) => void;
}

function renderInlineTokens(tokens: Token[] | undefined, keyPrefix: string): React.ReactNode {
  if (!tokens || tokens.length === 0) return null;

  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case 'text': {
        const textToken = token as Tokens.Text;
        if (textToken.tokens && textToken.tokens.length > 0) {
          return (
            <React.Fragment key={key}>
              {renderInlineTokens(textToken.tokens, key)}
            </React.Fragment>
          );
        }
        return <React.Fragment key={key}>{textToken.text}</React.Fragment>;
      }
      case 'strong': {
        const strongToken = token as Tokens.Strong;
        return (
          <strong key={key} className="font-semibold text-[#111318] dark:text-[#f2f4f8]">
            {renderInlineTokens(strongToken.tokens, key)}
          </strong>
        );
      }
      case 'em': {
        const emToken = token as Tokens.Em;
        return (
          <em key={key} className="italic">
            {renderInlineTokens(emToken.tokens, key)}
          </em>
        );
      }
      case 'codespan': {
        const codeToken = token as Tokens.Codespan;
        return <code key={key}>{codeToken.text}</code>;
      }
      case 'link': {
        const linkToken = token as Tokens.Link;
        const isExternal = /^https?:\/\//i.test(linkToken.href);
        return (
          <a
            key={key}
            href={linkToken.href}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
          >
            {renderInlineTokens(linkToken.tokens, key)}
          </a>
        );
      }
      case 'del': {
        const delToken = token as Tokens.Del;
        return <del key={key}>{renderInlineTokens(delToken.tokens, key)}</del>;
      }
      case 'br':
        return <br key={key} />;
      default:
        return 'raw' in token ? <React.Fragment key={key}>{token.raw}</React.Fragment> : null;
    }
  });
}

export function MarkdownRenderer({ markdown, theme, onCopyNotify }: MarkdownRendererProps) {
  const tokens = useMemo(() => marked.lexer(markdown), [markdown]);

  const renderBlockToken = (token: Token, idx: number): React.ReactNode => {
    const key = `block-${idx}`;

    switch (token.type) {
      case 'heading': {
        const h = token as Tokens.Heading;
        const plainText = h.text.replace(/`/g, '').trim();
        const id = slugifyHeading(plainText);
        const content = renderInlineTokens(h.tokens, key);
        if (h.depth === 1) {
          return (
            <h1 key={key} id={id} className="text-[#111318] dark:text-[#f2f4f8]">
              {content}
            </h1>
          );
        }
        if (h.depth === 2) {
          return (
            <h2 key={key} id={id} className="scroll-mt-6 text-[#181b20] dark:text-[#eef0f4]">
              {content}
            </h2>
          );
        }
        return (
          <h3 key={key} id={id} className="scroll-mt-6 text-[#1f2328] dark:text-[#e4e6eb]">
            {content}
          </h3>
        );
      }

      case 'paragraph': {
        const p = token as Tokens.Paragraph;
        return (
          <p key={key} className="text-[#343942] dark:text-[#c7cad1]">
            {renderInlineTokens(p.tokens, key)}
          </p>
        );
      }

      case 'code': {
        const codeToken = token as Tokens.Code;
        return (
          <CodeBlock
            key={key}
            code={codeToken.text}
            language={codeToken.lang}
            theme={theme}
            onCopyNotify={onCopyNotify}
          />
        );
      }

      case 'blockquote': {
        const bq = token as Tokens.Blockquote;
        return (
          <blockquote key={key} className="text-[#3e434d] dark:text-[#c4c7ce]">
            {bq.tokens.map((child, childIdx) => renderBlockToken(child, idx * 100 + childIdx))}
          </blockquote>
        );
      }

      case 'list': {
        const list = token as Tokens.List;
        const ListTag = list.ordered ? 'ol' : 'ul';
        return (
          <ListTag key={key} className="text-[#343942] dark:text-[#c7cad1]">
            {list.items.map((item, itemIdx) => (
              <li key={`${key}-item-${itemIdx}`}>
                {item.tokens.map((subToken, subIdx) => {
                  if (subToken.type === 'text') {
                    const textToken = subToken as Tokens.Text;
                    return (
                      <React.Fragment key={`${key}-sub-${subIdx}`}>
                        {textToken.tokens
                          ? renderInlineTokens(textToken.tokens, `${key}-sub-${subIdx}`)
                          : textToken.text}
                      </React.Fragment>
                    );
                  }
                  return renderBlockToken(subToken, idx * 1000 + itemIdx * 10 + subIdx);
                })}
              </li>
            ))}
          </ListTag>
        );
      }

      case 'table': {
        const table = token as Tokens.Table;
        return (
          <div
            key={key}
            className="ide-scroll my-5 overflow-x-auto rounded-md border border-[#dfe1e5] dark:border-[#393b40]"
          >
            <table className="!my-0">
              <thead>
                <tr>
                  {table.header.map((cell, cellIdx) => (
                    <th
                      key={`${key}-th-${cellIdx}`}
                      className="text-[#1f2328] dark:text-[#eef0f4]"
                    >
                      {renderInlineTokens(cell.tokens, `${key}-th-${cellIdx}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, rowIdx) => (
                  <tr
                    key={`${key}-tr-${rowIdx}`}
                    className="transition-colors hover:bg-[#f7f8fa] dark:hover:bg-[#26282e]"
                  >
                    {row.map((cell, cellIdx) => (
                      <td
                        key={`${key}-td-${rowIdx}-${cellIdx}`}
                        className="tabular-nums text-[#343942] dark:text-[#c7cad1]"
                      >
                        {renderInlineTokens(cell.tokens, `${key}-td-${rowIdx}-${cellIdx}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }

      case 'hr':
        return <hr key={key} className="my-7 border-[#ebecf0] dark:border-[#32343a]" />;

      case 'space':
        return null;

      default:
        return null;
    }
  };

  return <div className="journal-prose">{tokens.map((t, idx) => renderBlockToken(t, idx))}</div>;
}
