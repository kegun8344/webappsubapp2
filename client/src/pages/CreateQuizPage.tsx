import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import QuizDetailsForm from '../components/QuizDetailsForm'
import { createQuiz, getModuleOptions } from '../services/quizService'
import type { ModuleOption } from '../types/quiz'
import { toQuizRequest, type QuizFormValues } from '../utils/quizValidation'

const emptyQuiz: QuizFormValues = { title: '', description: '', moduleId: '', difficulty: 'Easy' }

/*
 * Create quiz or memory cards, same page as Quiz/Create in Subapp 1.
 * ?type=Memory comes from the Create popup. Afterwards the user goes on to the questions or the pairs.
 */
export default function CreateQuizPage() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const isMemory = searchParams.get('type') === 'Memory'

    const [modules, setModules] = useState<ModuleOption[]>([])
    const [modulesError, setModulesError] = useState<string | null>(null)

    useEffect(() => {
        let active = true

        getModuleOptions()
            .then((result) => {
                if (active) setModules(result)
            })
            .catch(() => {
                if (active) setModulesError('The modules could not be loaded. Please refresh the page.')
            })

        return () => {
            active = false
        }
    }, [])

    async function handleSubmit(values: QuizFormValues) {
        /* Errors are shown by the form */
        const quiz = await createQuiz({ ...toQuizRequest(values), type: isMemory ? 'Memory' : 'Quiz' })

        if (isMemory) {
            navigate(`/quizzes/${quiz.id}/memory`)
        } else {
            navigate(`/quizzes/${quiz.id}/edit`, { state: { message: 'Quiz created. Now add some questions.' } })
        }
    }

    return (
        <div className="mx-auto" style={{ maxWidth: 700 }}>
            <h1 className="landing-title mb-2">{isMemory ? 'Create memory cards' : 'Create quiz'}</h1>
            <p className="lead text-secondary mb-4">
                {isMemory
                    ? 'Give the cards a title, a module and a difficulty. You add the pairs next.'
                    : 'Give the quiz a title, a module and a difficulty. You add the questions next.'}
            </p>

            {modulesError && <div className="alert alert-warning" role="alert">{modulesError}</div>}

            <QuizDetailsForm initial={emptyQuiz} modules={modules} mode="create" onSubmit={handleSubmit} />
        </div>
    )
}