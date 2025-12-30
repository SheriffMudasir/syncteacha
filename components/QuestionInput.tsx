'use client';

import React, { useRef, useState } from 'react';
import { QuestionData, ExamType, PlayerStatus } from '@/lib/types';
import {
    AcademicCapIcon,
    PhotoIcon,
    XMarkIcon,
    BookOpenIcon,
    CalendarIcon,
    HashtagIcon
} from '@heroicons/react/24/outline';

interface QuestionInputProps {
    questionData: QuestionData;
    setQuestionData: (data: QuestionData) => void;
    status: PlayerStatus;
    isRecording: boolean;
}

const EXAM_TYPES: ExamType[] = ['JAMB', 'WAEC', 'NECO', 'Other'];

const SUBJECTS = [
    'Mathematics',
    'Physics',
    'Chemistry',
    'Biology',
    'English',
    'Economics',
    'Government',
    'Literature',
    'Geography',
    'Accounting',
    'Commerce',
    'Agricultural Science',
    'Computer Science',
    'Further Mathematics',
    'Other'
];

// Generate years from current year back to 1980
const YEARS = Array.from({ length: new Date().getFullYear() - 1979 }, (_, i) =>
    String(new Date().getFullYear() - i)
);

const QuestionInput: React.FC<QuestionInputProps> = ({
    questionData,
    setQuestionData,
    status,
    isRecording
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [dragActive, setDragActive] = useState(false);

    const isDisabled = status === PlayerStatus.PLAYING || status === PlayerStatus.GENERATING || isRecording;

    const updateField = <K extends keyof QuestionData>(field: K, value: QuestionData[K]) => {
        setQuestionData({ ...questionData, [field]: value });
    };

    const handleImageUpload = (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const base64 = e.target?.result as string;
            updateField('imageBase64', base64);
        };
        reader.readAsDataURL(file);
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleImageUpload(e.dataTransfer.files[0]);
        }
    };

    const removeImage = () => {
        updateField('imageBase64', undefined);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="flex flex-col gap-4">
            {/* Exam Details Row */}
            <div className="grid grid-cols-2 gap-3">
                {/* Exam Type */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-gray-500 flex items-center gap-1">
                        <AcademicCapIcon className="w-3 h-3" />
                        Exam
                    </label>
                    <select
                        value={questionData.examType}
                        onChange={(e) => updateField('examType', e.target.value as ExamType)}
                        disabled={isDisabled}
                        className="w-full p-2 rounded-lg border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 bg-gray-50 text-gray-800 text-sm disabled:opacity-50"
                    >
                        {EXAM_TYPES.map((exam) => (
                            <option key={exam} value={exam}>
                                {exam}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Subject */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-gray-500 flex items-center gap-1">
                        <BookOpenIcon className="w-3 h-3" />
                        Subject
                    </label>
                    <select
                        value={questionData.subject}
                        onChange={(e) => updateField('subject', e.target.value)}
                        disabled={isDisabled}
                        className="w-full p-2 rounded-lg border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 bg-gray-50 text-gray-800 text-sm disabled:opacity-50"
                    >
                        {SUBJECTS.map((subject) => (
                            <option key={subject} value={subject}>
                                {subject}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Year and Question Number Row */}
            <div className="grid grid-cols-2 gap-3">
                {/* Year */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-gray-500 flex items-center gap-1">
                        <CalendarIcon className="w-3 h-3" />
                        Year
                    </label>
                    <select
                        value={questionData.year}
                        onChange={(e) => updateField('year', e.target.value)}
                        disabled={isDisabled}
                        className="w-full p-2 rounded-lg border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 bg-gray-50 text-gray-800 text-sm disabled:opacity-50"
                    >
                        {YEARS.map((year) => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Question Number */}
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-medium text-gray-500 flex items-center gap-1">
                        <HashtagIcon className="w-3 h-3" />
                        Question No.
                    </label>
                    <input
                        type="text"
                        value={questionData.questionNumber}
                        onChange={(e) => updateField('questionNumber', e.target.value)}
                        disabled={isDisabled}
                        placeholder="e.g. 47"
                        className="w-full p-2 rounded-lg border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 bg-gray-50 text-gray-800 text-sm disabled:opacity-50"
                    />
                </div>
            </div>

            {/* Question Text */}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">
                    Question (type or paste the question text)
                </label>
                <textarea
                    value={questionData.questionText}
                    onChange={(e) => updateField('questionText', e.target.value)}
                    disabled={isDisabled}
                    className="w-full h-24 p-3 rounded-lg border-2 border-gray-200 focus:border-indigo-500 focus:ring-0 resize-none bg-gray-50 text-gray-800 text-sm disabled:opacity-50"
                    placeholder="e.g. In the above diagram if PS = SR and PQ//SR. What is the size of PQR?"
                />
            </div>

            {/* Image Upload */}
            <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-gray-500">
                    Question Image (optional - upload if the question has diagrams)
                </label>

                {questionData.imageBase64 ? (
                    <div className="relative rounded-lg overflow-hidden border-2 border-indigo-200 bg-white">
                        <img
                            src={questionData.imageBase64}
                            alt="Question"
                            className="w-full h-32 object-contain bg-gray-50"
                        />
                        <button
                            onClick={removeImage}
                            disabled={isDisabled}
                            className="absolute top-2 right-2 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-md transition-colors disabled:opacity-50"
                        >
                            <XMarkIcon className="w-4 h-4" />
                        </button>
                    </div>
                ) : (
                    <div
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        onClick={() => !isDisabled && fileInputRef.current?.click()}
                        className={`
              w-full h-24 rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors
              ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}
              ${dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'}
            `}
                    >
                        <PhotoIcon className="w-6 h-6 text-gray-400" />
                        <span className="text-xs text-gray-500">
                            {dragActive ? 'Drop image here' : 'Click or drag image here'}
                        </span>
                    </div>
                )}

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                    className="hidden"
                />
            </div>
        </div>
    );
};

export default QuestionInput;
