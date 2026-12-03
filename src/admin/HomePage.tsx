import { useEffect, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { CONTENT_FIELDS, CONTENT_GROUPS, HIDEABLE, SECTION_LABELS, normaliseContent, type ContentField, type SectionId, type SiteContent } from '../../shared/content'
import { Loadable, adminApi, useAction, useAdminData } from './shared'

export function HomePage() {
  const state = useAdminData<Partial<SiteContent>>('/content')
  return (
    <>
      <div className="adm-head"><h1>Home page</h1><a className="text-link" href="/#home" target="_blank" rel="noreferrer">PREVIEW IN A NEW TAB</a></div>
      <Loadable state={state}>{(data) => <Editor initial={normaliseContent(data)} />}</Loadable>
    </>
  )
}

/** Every field shows what is live now; anything left equal to the default, or blank, is not stored. */
const toValues = (content: SiteContent) => Object.fromEntries(CONTENT_FIELDS.map((f) => [f.key, content.text[f.key] ?? f.fallback]))

function Editor({ initial }: { initial: SiteContent }) {
  const [values, setValues] = useState<Record<string, string>>(() => toValues(initial))
  const [order, setOrder] = useState(initial.order)
  const [hidden, setHidden] = useState(initial.hidden)
  const [dirty, setDirty] = useState(false)
  const action = useAction()

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const set = (key: string, value: string) => {
    setValues((current) => ({ ...current, [key]: value }))
    setDirty(true)
  }

  const move = (index: number, step: -1 | 1) => {
    const next = [...order]
    ;[next[index], next[index + step]] = [next[index + step], next[index]]
    setOrder(next)
    setDirty(true)
  }

  const toggle = (id: SectionId, visible: boolean) => {
    setHidden((current) => (visible ? current.filter((item) => item !== id) : [...current, id]))
    setDirty(true)
  }

  const save = async (event: FormEvent) => {
    event.preventDefault()
    const text = Object.fromEntries(
      CONTENT_FIELDS.flatMap((field) => {
        const value = values[field.key].trim()
        return value && value !== field.fallback ? [[field.key, value]] : []
      }),
    )
    if (await action.run(() => adminApi('/content', { body: { text, order, hidden } }), 'Saved. Shoppers see the change when they next load the site.')) setDirty(false)
  }

  const control = (field: ContentField) => {
    const id = `content-${field.key}`
    const shared = { id, value: values[field.key], maxLength: field.max, 'aria-describedby': field.hint ? `${id}-hint` : undefined }
    return (
      <div className="field" key={field.key}>
        <label htmlFor={id}>{field.label}</label>
        {field.kind === 'long' ? (
          <textarea {...shared} rows={3} onChange={(e) => set(field.key, e.target.value)} />
        ) : field.kind === 'image' ? (
          <ImageControl id={id} value={values[field.key]} onChange={(url) => set(field.key, url)} />
        ) : (
          <input {...shared} onChange={(e) => set(field.key, e.target.value)} />
        )}
        {field.hint && <span className="field-hint" id={`${id}-hint`}>{field.hint}</span>}
        {field.fallback && values[field.key] !== field.fallback && <button type="button" className="link-button adm-reset" onClick={() => set(field.key, field.fallback)}>Restore original</button>}
      </div>
    )
  }

  return (
    <form onSubmit={save} className="adm-form">
      <fieldset>
        <legend>Sections</legend>
        <p>The offer bar and hero always come first. Reorder or hide what follows.</p>
        <ol className="adm-sections">
          {order.map((id, index) => (
            <li key={id}>
              <span>{SECTION_LABELS[id]}</span>
              <label className="adm-check">
                <input type="checkbox" checked={!hidden.includes(id)} disabled={!HIDEABLE.includes(id)} onChange={(e) => toggle(id, e.target.checked)} /> Shown
              </label>
              <button type="button" className="adm-move" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move ${SECTION_LABELS[id]} up`}><ArrowUp size={16} /></button>
              <button type="button" className="adm-move" disabled={index === order.length - 1} onClick={() => move(index, 1)} aria-label={`Move ${SECTION_LABELS[id]} down`}><ArrowDown size={16} /></button>
            </li>
          ))}
        </ol>
      </fieldset>

      {CONTENT_GROUPS.map((group) => (
        <details className="adm-group" key={group.title}>
          <summary>{group.title}</summary>
          {group.title === 'Offer bar' && <p>Leave all three offers blank to keep the automatic price and delivery offers.</p>}
          {group.fields.map(control)}
        </details>
      ))}

      {action.feedback}
      <div className="adm-actions">
        <button className="button button-dark" type="submit" disabled={action.busy}>{action.busy ? 'SAVING…' : 'SAVE HOME PAGE'}</button>
        {dirty && <span role="status">Unsaved changes</span>}
      </div>
    </form>
  )
}

function ImageControl({ id, value, onChange }: { id: string; value: string; onChange: (url: string) => void }) {
  const action = useAction()
  return (
    <div className="adm-upload">
      {value && <img className="adm-hero-preview" src={value} alt="Current custom photo" />}
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        disabled={action.busy}
        onChange={(event) => {
          const input = event.target
          const file = input.files?.[0]
          if (file) void action.run(async () => onChange((await adminApi<{ url: string }>('/uploads', { file })).url), 'Uploaded. Save to publish it.')
          input.value = ''
        }}
      />
      {value && <button type="button" className="link-button adm-reset" onClick={() => onChange('')}>Use the original photo</button>}
      {action.busy && <span role="status">Uploading…</span>}
      {action.feedback}
    </div>
  )
}
