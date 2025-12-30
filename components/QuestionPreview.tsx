'use client';

import React from 'react';
import { QuestionData } from '@/lib/types';
import { PhotoIcon, DocumentTextIcon } from '@heroicons/react/24/outline';

interface QuestionPreviewProps {
    questionData: QuestionData;
    questionContext: string;
}

const QuestionPreview: React.FC<QuestionPreviewProps> = ({
    questionData,
    questionContext
}) => {
    const hasImage = Boolean(questionData.imageBase64);
    const hasText = Boolean(questionData.questionText.trim());

    return (
        <div className="bg-white rounded-2xl shadow-xl p-6 flex flex-col gap-5 h-full border border-gray-100 overflow-hidden">
            {/* Header */}
            <div className="shrink-0">
                <div className="flex items-center gap-2 mb-2">
                    <span className="bg-amber-500 text-white p-1.5 rounded-lg">
                        <DocumentTextIcon className="w-5 h-5" />
                    </span>
                    <h2 className="text-xl font-bold text-gray-800">Question</h2>
                </div>
                {questionContext && (
                    <p className="text-indigo-600 font-medium text-sm">{questionContext}</p>
                )}
            </div>

            {/* Divider */}
            <div className="border-t border-gray-100"></div>

            {/* Question Content - Scrollable Area */}
            <div className="flex-1 overflow-y-auto flex flex-col gap-4">
                {/* Question Image */}
                {hasImage && (
                    <div className="rounded-xl overflow-hidden border-2 border-gray-200 bg-gray-50">
                        <img
                            src={questionData.imageBase64}
                            alt="Question"
                            className="w-full h-auto max-h-[350px] object-contain"
                        />
                    </div>
                )}

                {/* Question Text */}
                {hasText && (
                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                        <p className="text-gray-700 text-base leading-relaxed whitespace-pre-wrap">
                            {questionData.questionText}
                        </p>
                    </div>
                )}

                {/* Fallback if neither image nor text */}
                {!hasImage && !hasText && (
                    <div className="flex-1 flex items-center justify-center text-gray-400">
                        <div className="text-center">
                            <PhotoIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                            <p>No question content available</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Status Indicator */}
            <div className="shrink-0 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-3 justify-center">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-gray-600">
                        Explanation in progress...
                    </span>
                </div>
                <p className="text-xs text-gray-400 text-center mt-2">
                    Watch the board for the step-by-step solution
                </p>
            </div>
        </div>
    );
};

export default QuestionPreview;
