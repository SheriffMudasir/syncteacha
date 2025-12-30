export interface Token {
    text: string;
    startCharIndex: number;
    endCharIndex: number;
    isWhitespace: boolean;
    blockIndex: number;
}

export type BlockType = 'text' | 'equation' | 'mermaid' | 'image_prompt' | 'plot';

export interface LessonBlock {
    type: BlockType;
    content: string;
}

export enum PlayerStatus {
    IDLE = 'IDLE',
    GENERATING = 'GENERATING',
    PLAYING = 'PLAYING',
    PAUSED = 'PAUSED',
    COMPLETED = 'COMPLETED',
    ERROR = 'ERROR'
}

export interface LessonData {
    topic: string;
    content: string;
}

export type ExamType = 'JAMB' | 'WAEC' | 'NECO' | 'Other';

export interface QuestionData {
    examType: ExamType;
    subject: string;
    year: string;
    questionNumber: string;
    questionText: string;
    imageBase64?: string;
}
