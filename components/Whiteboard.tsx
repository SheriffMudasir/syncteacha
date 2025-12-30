'use client';

import React, { useEffect, useRef } from 'react';
import { Token, PlayerStatus, LessonBlock } from '@/lib/types';
import { MermaidBlock, ImageBlock, PlotBlock } from './VisualBlocks';

interface WhiteboardProps {
  blocks: LessonBlock[];
  tokens: Token[];
  revealedIndex: number;
  status: PlayerStatus;
  questionContext?: string;
  questionImage?: string;
}

const Whiteboard: React.FC<WhiteboardProps> = ({
  blocks,
  tokens,
  revealedIndex,
  status,
  questionContext,
  questionImage
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeElementRef = useRef<HTMLElement>(null);

  // Auto-scroll logic
  useEffect(() => {
    if (activeElementRef.current && containerRef.current) {
      const container = containerRef.current;
      const element = activeElementRef.current;

      const containerRect = container.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();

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

    const firstTokenIndex = tokens.findIndex(t => t.blockIndex === blockIndex);

    if (firstTokenIndex === -1) {
      let prevTokenEnd = -1;
      for (let i = tokens.length - 1; i >= 0; i--) {
        if (tokens[i].blockIndex < blockIndex) {
          prevTokenEnd = i;
          break;
        }
      }
      if (prevTokenEnd === -1) return true;
      return revealedIndex >= prevTokenEnd;
    }

    return revealedIndex >= firstTokenIndex - 1;
  };

  return (
    <div className="relative w-full h-full bg-paper rounded-xl shadow-inner border-8 border-gray-200 overflow-hidden flex flex-col">
      {/* Whiteboard Header */}
      <div className="h-14 bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center px-5 justify-between select-none shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-400/80"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-400/80"></div>
            <div className="w-3 h-3 rounded-full bg-green-400/80"></div>
          </div>
          {questionContext && (
            <span className="text-white font-semibold text-sm tracking-wide">
              {questionContext}
            </span>
          )}
        </div>
        <div className="text-white/80 text-xs font-medium">
          SyncTeacha
        </div>
      </div>

      {/* Content Area */}
      <div
        ref={containerRef}
        className="flex-1 p-6 md:p-10 overflow-y-auto relative"
      >
        {showPlaceholder && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-300 select-none pointer-events-none">
            <div className="text-center">
              <p className="mb-2 text-5xl opacity-50">📝</p>
              <p className="text-lg">Enter a question and click "Solve Question"</p>
              <p className="text-sm mt-2 text-gray-400">You can type the question or upload an image</p>
            </div>
          </div>
        )}

        {status === PlayerStatus.GENERATING && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-lg font-semibold text-gray-700">Analyzing question and generating solution...</span>
            </div>
            <div className="animate-pulse flex flex-col gap-3">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-32 bg-gray-100 rounded w-full border-2 border-dashed border-gray-200"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            </div>
          </div>
        )}

        {/* Question Image Display (if provided and solution is being shown) */}
        {questionImage && blocks.length > 0 && (
          <div className="mb-6 p-4 bg-amber-50 rounded-xl border-2 border-amber-200 shadow-sm">
            <div className="text-xs font-semibold text-amber-700 mb-2 uppercase tracking-wide">
              Question Image
            </div>
            <img
              src={questionImage}
              alt="Question"
              className="max-w-full max-h-48 object-contain mx-auto rounded-lg shadow-sm"
            />
          </div>
        )}

        {/* Solution Content */}
        <div className="space-y-6">
          {blocks.map((block, bIdx) => {
            const isVisible = getBlockVisibility(bIdx);

            if (!isVisible) return <div key={bIdx} className="opacity-0 h-0 overflow-hidden"></div>;

            // Skip blocks with empty content
            if (!block.content || block.content.trim() === '') {
              return null;
            }

            if (block.type === 'text') {
              return (
                <div key={bIdx} className="font-hand text-2xl md:text-3xl leading-relaxed tracking-wide text-ink whitespace-pre-wrap transition-opacity duration-500">
                  {tokens.filter(t => t.blockIndex === bIdx).map((token) => {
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
            } else if (block.type === 'equation') {
              // Equation block - centered like a teacher's board work
              return (
                <div key={bIdx} className="my-4 py-3 animate-fade-in-up">
                  <div className="flex justify-center">
                    <div className="inline-block px-8 py-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border-2 border-indigo-200 shadow-sm">
                      <div className="font-mono text-2xl md:text-3xl font-semibold text-indigo-900 tracking-wide text-center">
                        {tokens.filter(t => t.blockIndex === bIdx).map((token) => {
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
                                  inline-block transition-all duration-300 rounded px-0.5
                                  ${isFuture ? 'opacity-0 blur-sm translate-y-2' : 'opacity-100 blur-0 translate-y-0'}
                                  ${isCurrent ? 'bg-yellow-300 scale-110 shadow-sm' : ''}
                                `}
                            >
                              {token.text}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            } else if (block.type === 'mermaid') {
              return (
                <div key={bIdx} ref={blocks[bIdx - 1]?.type === 'text' && tokens.filter(t => t.blockIndex === bIdx - 1).some((t) => tokens.indexOf(t) === revealedIndex) ? (activeElementRef as React.RefObject<HTMLDivElement>) : null} className="animate-fade-in-up">
                  <MermaidBlock chart={block.content} />
                </div>
              );
            } else if (block.type === 'image_prompt') {
              return (
                <div key={bIdx} ref={blocks[bIdx - 1]?.type === 'text' && tokens.filter(t => t.blockIndex === bIdx - 1).some((t) => tokens.indexOf(t) === revealedIndex) ? (activeElementRef as React.RefObject<HTMLDivElement>) : null} className="animate-fade-in-up">
                  <ImageBlock prompt={block.content} />
                </div>
              );
            } else if (block.type === 'plot') {
              return (
                <div key={bIdx} ref={blocks[bIdx - 1]?.type === 'text' && tokens.filter(t => t.blockIndex === bIdx - 1).some((t) => tokens.indexOf(t) === revealedIndex) ? (activeElementRef as React.RefObject<HTMLDivElement>) : null} className="animate-fade-in-up">
                  <PlotBlock plotData={block.content} />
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