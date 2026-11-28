import { useEffect, useRef, useState } from 'react'
import type { MemoryCard } from '../types/play'

/*
 * The memory game, the same as memory.js in Subapp 1.
 * Click two cards: if they belong to the same pair they stay open, otherwise they turn back after a second.
 * Practice only: nothing is sent to the server.
 */
export default function MemoryBoard({ cards }: { cards: MemoryCard[] }) {
    /* The cards that are face up but not matched yet (positions on the board) */
    const [open, setOpen] = useState<number[]>([])

    /* The pairs that have been found */
    const [matched, setMatched] = useState<number[]>([])

    /* True while two wrong cards are shown, so a third card cannot be clicked */
    const [locked, setLocked] = useState(false)

    /* Told to screen reader users, e.g. "Match! 2 of 4 pairs found." */
    const [status, setStatus] = useState('')

    const timer = useRef<number | undefined>(undefined)
    const totalPairs = cards.length / 2

    /* Stop the "turn back" timer if the user leaves the page */
    useEffect(() => () => window.clearTimeout(timer.current), [])

    function flip(index: number) {
        if (locked || open.includes(index) || matched.includes(cards[index].pairId)) return

        const nowOpen = [...open, index]

        if (nowOpen.length < 2) {
            setOpen(nowOpen)
            return
        }

        const [first, second] = nowOpen

        if (cards[first].pairId === cards[second].pairId) {
            /* A match: both cards stay open */
            const found = matched.length + 1
            setMatched([...matched, cards[first].pairId])
            setOpen([])
            setStatus(found === totalPairs ? 'All pairs found!' : `Match! ${found} of ${totalPairs} pairs found.`)
        } else {
            /* Not a match: show them for a second, then turn them back */
            setOpen(nowOpen)
            setLocked(true)
            setStatus('Not a match.')

            timer.current = window.setTimeout(() => {
                setOpen([])
                setLocked(false)
            }, 1000)
        }
    }

    return (
        <>
            <div className="memory-board">
                {cards.map((card, index) => {
                    const isMatched = matched.includes(card.pairId)
                    const faceUp = isMatched || open.includes(index)

                    return (
                        <button
                            key={`${card.pairId}-${card.isTerm ? 'term' : 'description'}`}
                            type="button"
                            className={`memory-card${card.isTerm ? ' is-term' : ''}${faceUp ? ' is-flipped' : ''}${isMatched ? ' is-matched' : ''}`}
                            aria-label={faceUp ? card.text : 'Hidden card'}
                            disabled={isMatched}
                            onClick={() => flip(index)}
                        >
                            <span className="memory-card-back" aria-hidden="true">?</span>
                            <span className="memory-card-text" aria-hidden="true">{card.text}</span>
                        </button>
                    )
                })}
            </div>

            <p className="text-secondary small mt-2 mb-0" aria-live="polite">{status}</p>
        </>
    )
}