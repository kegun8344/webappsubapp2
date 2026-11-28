import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

/* "Create" opens a popup to choose memory cards or a quiz, the same as the Quizzes page in Subapp 1 */
export default function CreateButton() {
    const [open, setOpen] = useState(false)
    const firstChoice = useRef<HTMLAnchorElement>(null)

    /* Focus the first choice, and let Escape close the popup like a normal Bootstrap modal */
    useEffect(() => {
        if (!open) return

        firstChoice.current?.focus()

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setOpen(false)
        }

        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
    }, [open])

    return (
        <>
            <button
                type="button"
                className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2"
                onClick={() => setOpen(true)}
            >
                <i className="bi bi-plus-lg icon-plus" aria-hidden="true"></i>
                Create
            </button>

            {open && (
                <>
                    <div className="modal d-block" tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="create-title">
                        <div className="modal-dialog modal-dialog-centered">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h2 className="modal-title fs-5 fw-bold" id="create-title">Create</h2>
                                    <button type="button" className="btn-close" aria-label="Close" onClick={() => setOpen(false)}></button>
                                </div>

                                <div className="modal-body">
                                    <p className="text-secondary mb-3">What do you want to create?</p>

                                    <div className="d-grid gap-2">
                                        <Link ref={firstChoice} className="btn btn-outline-primary text-start p-3" to="/quizzes/new?type=Memory">
                                            <span className="fw-semibold d-block">Memory cards</span>
                                            <span className="small text-secondary">Match terms with their descriptions. For practice, no points.</span>
                                        </Link>

                                        <Link className="btn btn-outline-primary text-start p-3" to="/quizzes/new?type=Quiz">
                                            <span className="fw-semibold d-block">Quiz</span>
                                            <span className="small text-secondary">Multiple choice questions.</span>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Dark background behind the popup. A click outside closes it. */}
                    <div className="modal-backdrop show" onClick={() => setOpen(false)}></div>
                </>
            )}
        </>
    )
}