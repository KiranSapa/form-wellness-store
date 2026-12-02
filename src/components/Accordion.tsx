import { useId, useState, type ReactNode } from 'react'
import { Plus } from 'lucide-react'

export type AccordionItem = { question: string; answer: ReactNode }

/** FAQ accordion: one panel open at a time, buttons with aria-expanded / aria-controls. */
export function Accordion({ items, defaultOpen = -1 }: { items: AccordionItem[]; defaultOpen?: number }) {
  const [open, setOpen] = useState(defaultOpen)
  const baseId = useId()

  return (
    <div className="accordion">
      {items.map((item, index) => {
        const expanded = open === index
        const panelId = `${baseId}-panel-${index}`
        const buttonId = `${baseId}-button-${index}`
        return (
          <div className={`accordion-item ${expanded ? 'is-open' : ''}`} key={item.question}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => setOpen(expanded ? -1 : index)}
              >
                {item.question}
                <Plus size={16} aria-hidden="true" />
              </button>
            </h3>
            <div id={panelId} role="region" aria-labelledby={buttonId} className="accordion-panel" hidden={!expanded}>
              {item.answer}
            </div>
          </div>
        )
      })}
    </div>
  )
}
