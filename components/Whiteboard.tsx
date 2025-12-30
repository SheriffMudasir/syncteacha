'use client';

import React, { useEffect, useRef } from 'react';
import { Token, PlayerStatus, LessonBlock } from '@/lib/types';
import { MermaidBlock, ImageBlock, PlotBlock } from './VisualBlocks';

interface WhiteboardProps {
  blocks: LessonBlock[];
  tokens: Token[];
  revealedIndex: number; // Index into the tokens array
  status: PlayerStatus;
}

const Whiteboard: React.FC<WhiteboardProps> = ({ blocks, tokens, revealedIndex, status }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeElementRef = useRef<HTMLElement>(null);

  // Auto-scroll logic
  useEffect(() => {
    if (activeElementRef.current && containerRef.current) {
      const container = containerRef.current;
      const element = activeElementRef.current;

      const containerRect = container.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();

      // Scroll if element is out of bounds
      const offset = 150;
      if (elementRect.bottom > containerRect.bottom - offset || elementRect.top < containerRect.top + offset) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [revealedIndex]);

  const showPlaceholder = blocks.length === 0 && status !== PlayerStatus.GENERATING;

  // Helper to determine if a block should be visible
  const getBlockVisibility = (blockIndex: number) => {
    if (status === PlayerStatus.COMPLETED) return true;

    // Find the first token that belongs to this block
    const firstTokenIndex = tokens.findIndex(t => t.blockIndex === blockIndex);

    // If block has no tokens (visual block), we check the previous block's status
    if (firstTokenIndex === -1) {
      // It's a visual block. 
      // Find the previous text block's last token.
      // If the revealedIndex is passed that, show this visual.

      // Reverse search for a token belonging to a previous block
      let prevTokenEnd = -1;
      for (let i = tokens.length - 1; i >= 0; i--) {
        if (tokens[i].blockIndex < blockIndex) {
          prevTokenEnd = i;
          break;
        }
      }

      // If it's the very first block and visual, show immediately
      if (prevTokenEnd === -1) return true;

      return revealedIndex >= prevTokenEnd;
    }

    // If it's a text block, it's visible if any of its tokens are revealed (or if it's the start)
    return revealedIndex >= firstTokenIndex - 1; // -1 buffer to show slightly before
  };

  return (
    <div className="relative w-full h-full bg-paper rounded-xl shadow-inner border-8 border-gray-200 overflow-hidden flex flex-col">
      {/* Whiteboard Header */}
      <div className="h-12 bg-gray-100 border-b border-gray-200 flex items-center px-4 justify-between select-none shrink-0">
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-red-400"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
          <div className="w-3 h-3 rounded-full bg-green-400"></div>
        </div>
        <div className="text-gray-400 text-sm font-sans font-medium">SyncTeacha Lesson</div>
      </div>

      {/* Content Area */}
      <div
        ref={containerRef}
        className="flex-1 p-8 md:p-12 overflow-y-auto relative"
      >
        {showPlaceholder && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-300 select-none pointer-events-none">
            <div className="text-center">
              <p className="mb-2 text-5xl opacity-50">✎</p>
              <p>Ready to teach.</p>
            </div>
          </div>
        )}

        {status === PlayerStatus.GENERATING && (
          <div className="flex flex-col gap-4 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-32 bg-gray-100 rounded w-full border-2 border-dashed border-gray-200"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        )}

        <div className="space-y-6">
          {blocks.map((block, bIdx) => {
            const isVisible = getBlockVisibility(bIdx);

            if (!isVisible) return <div key={bIdx} className="opacity-0 h-0 overflow-hidden"></div>;

            if (block.type === 'text') {
              return (
                <div key={bIdx} className="font-hand text-3xl md:text-4xl leading-relaxed tracking-wide text-ink whitespace-pre-wrap transition-opacity duration-500">
                  {tokens.filter(t => t.blockIndex === bIdx).map((token, tLocalIdx) => {
                    // Find the global index of this token
                    // This is inefficient O(N^2) effectively in render, but N is small (150 words).
                    // Optimization: Pass global index stored in token.
                    // Since we don't store global index in token explicitly (we only have blockIndex), 
                    // we can find it by identity or calculate offset.
                    // Actually, we can just map the global tokens array? 
                    // No, we are iterating blocks. 
                    // Let's filter tokens for this block.
                    // We need to know if *this specific token instance* is revealed.
                    // We can find the token in the global `tokens` array using `indexOf` or by matching props if unique.
                    // But simpler: The tokenizer produced unique objects. 

                    const globalTokenIndex = tokens.indexOf(token);
                    const isRevealed = globalTokenIndex <= revealedIndex;
                    const isCurrent = globalTokenIndex === revealedIndex;
                    const isFuture = !isRevealed;

                    if (token.isWhitespace) return <span key={globalTokenIndex}>{token.text}</span>;

                    return (
                      <span
                        key={globalTokenIndex}
                        ref={isCurrent ? activeElementRef : null}
                        className={`
                            inline-block transition-all duration-300 rounded px-1
                            ${isFuture ? 'opacity-0 blur-sm translate-y-2' : 'opacity-100 blur-0 translate-y-0'}
                            ${isCurrent ? 'bg-yellow-200 scale-110 shadow-sm text-black font-bold' : ''}
                          `}
                      >
                        {token.text}
                      </span>
                    );
                  })}
                </div>
              );
            } else if (block.type === 'mermaid') {
              return (
                <div key={bIdx} ref={blocks[bIdx - 1]?.type === 'text' && tokens.filter(t => t.blockIndex === bIdx - 1).some((t, i, arr) => tokens.indexOf(t) === revealedIndex) ? (activeElementRef as React.RefObject<HTMLDivElement>) : null} className="animate-fade-in-up">
                  <MermaidBlock chart={block.content} />
                </div>
              );
            } else if (block.type === 'image_prompt') {
              return (
                <div key={bIdx} ref={blocks[bIdx - 1]?.type === 'text' && tokens.filter(t => t.blockIndex === bIdx - 1).some((t, i, arr) => tokens.indexOf(t) === revealedIndex) ? (activeElementRef as React.RefObject<HTMLDivElement>) : null} className="animate-fade-in-up">
                  <ImageBlock prompt={block.content} />
                </div>
              );
            }
            return null;
          })}
        </div>
      </div>
    </div>
  );
};

export default Whiteboard;