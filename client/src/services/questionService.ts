import { apiRequest } from './apiClient'
import type { MemoryFormRequest, Question, QuestionFormRequest } from '../types/quiz'

export function createQuestion(quizId: number, data: QuestionFormRequest): Promise<Question> {
    return apiRequest<Question>(`/api/quizzes/${quizId}/questions`, {
        method: 'POST',
        body: JSON.stringify(data),
    })
}

/* Changes the text and replaces all the answer options */
export function updateQuestion(id: number, data: QuestionFormRequest): Promise<Question> {
    return apiRequest<Question>(`/api/questions/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    })
}

/* Adds the pairs to new memory cards */
export function createMemory(quizId: number, data: MemoryFormRequest): Promise<Question> {
    return apiRequest<Question>(`/api/quizzes/${quizId}/memory`, {
        method: 'POST',
        body: JSON.stringify(data),
    })
}

/* Changes the instruction and replaces all pairs */
export function updateMemory(questionId: number, data: MemoryFormRequest): Promise<Question> {
    return apiRequest<Question>(`/api/questions/${questionId}/memory`, {
        method: 'PUT',
        body: JSON.stringify(data),
    })
}

export function deleteQuestion(id: number): Promise<void> {
    return apiRequest<void>(`/api/questions/${id}`, { method: 'DELETE' })
}