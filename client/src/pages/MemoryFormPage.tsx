import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ErrorAlert from '../components/ErrorAlert'
import LoadingSpinner from '../components/LoadingSpinner'
import { ApiError } from '../services/apiClient'
import { createMemory, updateMemory } from '../services/questionService'
import { getQuiz } from '../services/quizService'
import type { QuizDetail } from '../types/quiz'

/* 2 to 8 pairs gives 4 to 16 cards, so the board is never bigger than 4 x 4 (same as MemoryFormDto) */
const MIN_PAIRS = 2
const MAX_PAIRS = 8

/*
 * Add or edit the pairs of memory cards, the same page as Question/MemoryForm in Subapp 1.
 * If the cards already have pairs, the form edits them.
 */
export default function MemoryFormPage() {
    const quizId = Number(useParams().quizId)
    const [quiz, setQuiz] = useState<QuizDetail | null>(null)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let active = true

        getQuiz(quizId)
            .then((result) => {
                if (active) setQuiz(result)
            })
            .catch(() => {
                if (active) setError('The memory cards could not be loaded.')
            })

        return () => {
            active = false
        }
    }, [quizId])

    const problem = error
        ?? (quiz && !quiz.canManage ? 'Only the creator of these memory cards or an administrator can change them.' : null)
        ?? (quiz && quiz.type !== 'Memory' ? 'This is a quiz, not memory cards.' : null)

    if (problem) {
        return (
            <div className="mx-auto text-center py-5" style={{ maxWidth: 520 }}>
                <ErrorAlert message={problem} />
                <Link to="/quizzes" className="btn btn-outline-primary">Back to quizzes</Link>
            </div>
        )
    }

    if (!quiz) {
        return <LoadingSpinner message="Loading memory cards..." />
    }

    /* The form gets the starting values once, when the quiz has loaded */
    return <MemoryForm key={quiz.id} quiz={quiz} />
}

/* One pair row. The key keeps React from mixing up the inputs when a row in the middle is removed. */
interface PairRow {
    key: number
    term: string
    description: string
}

function MemoryForm({ quiz }: { quiz: QuizDetail }) {
    const navigate = useNavigate()

    /* Memory cards have one question with all the pairs */
    const existing = quiz.questions.find((question) => question.type === 'Memory') ?? null
    const startPairs = existing
        ? existing.pairs.map((pair) => ({ term: pair.term, description: pair.description }))
        : [{ term: '', description: '' }, { term: '', description: '' }]

    const [text, setText] = useState(existing?.text ?? 'Match each term with its description.')
    const [pairs, setPairs] = useState<PairRow[]>(startPairs.map((pair, index) => ({ key: index, ...pair })))
    const [formError, setFormError] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)

    /* Told to screen reader users, e.g. "Pair 3 added" */
    const [status, setStatus] = useState('')

    /* The next free row key. Only changed in event handlers. */
    const nextKey = useRef(startPairs.length)

    function updatePair(index: number, field: 'term' | 'description', value: string) {
        setPairs((rows) => rows.map((row, i) => (i === index ? { ...row, [field]: value } : row)))
        setFormError(null)
    }

    function addPair() {
        if (pairs.length >= MAX_PAIRS) return

        setPairs((rows) => [...rows, { key: nextKey.current++, term: '', description: '' }])
        setStatus(`Pair ${pairs.length + 1} added.`)
    }

    function removePair(index: number) {
        if (pairs.length <= MIN_PAIRS) return

        setPairs((rows) => rows.filter((_, i) => i !== index))
        setStatus(`Pair ${index + 1} removed.`)
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setFormError(null)

        /* The same rules are checked on the server (QuestionsController.ValidatePairs) */
        const cleaned = pairs.map((pair) => ({ term: pair.term.trim(), description: pair.description.trim() }))
        const terms = cleaned.map((pair) => pair.term.toLowerCase())

        if (!text.trim()) {
            setFormError('Please write an instruction.')
            return
        }
        if (cleaned.some((pair) => !pair.term || !pair.description)) {
            setFormError('Fill in every term and description, or remove the empty pair.')
            return
        }
        if (new Set(terms).size !== terms.length) {
            setFormError('Each term can only be used once.')
            return
        }

        setSubmitting(true)
        try {
            const body = { text: text.trim(), pairs: cleaned }

            if (existing) {
                await updateMemory(existing.id, body)
            } else {
                await createMemory(quiz.id, body)
            }

            navigate(`/quizzes/${quiz.id}/edit`, { state: { message: existing ? 'Memory cards updated.' : 'Memory cards saved.' } })
        } catch (err) {
            setFormError(
                err instanceof ApiError
                    ? (err.fieldErrors.pairs?.[0] ?? err.fieldErrors['']?.[0] ?? err.message)
                    : 'The memory cards could not be saved. Please try again.',
            )
            setSubmitting(false)
        }
    }

    return (
        <div className="page-narrow">
            <Link to={`/quizzes/${quiz.id}/edit`} className="btn btn-outline-secondary d-inline-flex align-items-center gap-2">
                <i className="bi bi-arrow-left btn-icon icon-back" aria-hidden="true"></i>
                Back to memory cards
            </Link>

            <h1 className="landing-title mt-3 mb-2">{existing ? 'Edit pairs' : 'Add pairs'}</h1>
            <p className="text-secondary mb-4">
                Memory cards: <strong>{quiz.title}</strong>
            </p>

            <form onSubmit={handleSubmit} noValidate>
                {formError && <div className="alert alert-danger" role="alert">{formError}</div>}

                <div className="mb-4">
                    <label htmlFor="memory-text" className="form-label fw-semibold">Instruction</label>
                    <input
                        id="memory-text"
                        className="form-control"
                        maxLength={500}
                        value={text}
                        onChange={(event) => {
                            setText(event.target.value)
                            setFormError(null)
                        }}
                    />
                </div>

                <fieldset className="mb-4" aria-describedby="pairs-help">
                    <legend className="form-label fw-semibold fs-6 mb-1">Pairs</legend>
                    <p id="pairs-help" className="text-secondary small mb-2">
                        Each pair becomes two cards. Add {MIN_PAIRS}–{MAX_PAIRS} pairs.
                    </p>

                    {pairs.map((pair, index) => (
                        <div className="d-flex align-items-center gap-2 mb-2" key={pair.key}>
                            <input
                                className="form-control"
                                maxLength={60}
                                placeholder="Term"
                                value={pair.term}
                                aria-label={`Term ${index + 1}`}
                                onChange={(event) => updatePair(index, 'term', event.target.value)}
                            />
                            <input
                                className="form-control"
                                maxLength={100}
                                placeholder="Description"
                                value={pair.description}
                                aria-label={`Description ${index + 1}`}
                                onChange={(event) => updatePair(index, 'description', event.target.value)}
                            />
                            {/* The last two pairs cannot be removed, memory cards need at least two */}
                            <button
                                type="button"
                                className="btn-close flex-shrink-0"
                                aria-label={`Remove pair ${index + 1}`}
                                disabled={pairs.length <= MIN_PAIRS}
                                onClick={() => removePair(index)}
                            ></button>
                        </div>
                    ))}

                    {pairs.length < MAX_PAIRS && (
                        <button type="button" className="btn btn-outline-primary btn-sm mt-1" onClick={addPair}>
                            + Add pair
                        </button>
                    )}

                    <div className="visually-hidden" aria-live="polite">{status}</div>
                </fieldset>

                <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>}
                        Save pairs
                    </button>
                    <Link to={`/quizzes/${quiz.id}/edit`} className="btn btn-outline-secondary">Cancel</Link>
                </div>
            </form>
        </div>
    )
}