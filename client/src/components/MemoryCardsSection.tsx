import { Link } from 'react-router-dom'
import type { QuizDetail } from '../types/quiz'

/* The pairs part of the edit page for memory cards, the same as Quiz/Edit in Subapp 1 */
export default function MemoryCardsSection({ quiz }: { quiz: QuizDetail }) {
    const memory = quiz.questions.find((question) => question.type === 'Memory')

    return (
        <section className="mt-5" aria-labelledby="cards-heading">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h2 id="cards-heading" className="h4 fw-bold mb-0">Pairs ({memory?.pairs.length ?? 0})</h2>
                <Link className="btn btn-primary d-inline-flex align-items-center gap-2" to={`/quizzes/${quiz.id}/memory`}>
                    <i className={`bi ${memory ? 'bi-pencil' : 'bi-plus-lg icon-plus'}`} aria-hidden="true"></i>
                    {memory ? 'Edit pairs' : 'Add pairs'}
                </Link>
            </div>

            {memory ? (
                <div className="card border-0 shadow-sm">
                    <div className="card-body">
                        <p className="text-secondary small mb-2">{memory.text}</p>
                        <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
                            {memory.pairs.map((pair) => (
                                <li key={pair.id}>
                                    <span className="fw-semibold">{pair.term}</span>{' '}
                                    <span className="text-secondary">– {pair.description}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            ) : (
                <p className="text-secondary fst-italic">No pairs yet. Add {2}–{8} pairs to make the cards playable.</p>
            )}
        </section>
    )
}