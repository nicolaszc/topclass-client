'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Image from 'next/image'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCheckCircle,
  faCircleInfo,
  faClock,
  faComments,
  faReply,
  faUser,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import type { ProviderComment, ProviderCommentsPayload } from '@/interfaces/comment'
import { useDualStickyColumns } from '@/hooks/useDualStickyColumns'
import { cn } from '@/lib/utils'

interface Props {
  providerSlug: string
  providerName: string
  providerImage?: string | null
  initialData?: ProviderCommentsPayload | null
}

interface ReplyTarget {
  id: number
  authorName: string
  depth: number
}

const DEFAULT_MAX_DEPTH = 4

const DATE_FORMATTER = new Intl.DateTimeFormat('es-CL', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'America/Santiago',
})

function formatCommentDate(isoDate: string): string {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) {
    return ''
  }
  return DATE_FORMATTER.format(parsed)
}

function appendReplyRecursive(
  nodes: ProviderComment[],
  parentId: number,
  reply: ProviderComment
): ProviderComment[] {
  return nodes.map((node) => {
    if (node.id === parentId) {
      return {
        ...node,
        replies: [...node.replies, reply],
      }
    }
    if (node.replies.length > 0) {
      return {
        ...node,
        replies: appendReplyRecursive(node.replies, parentId, reply),
      }
    }
    return node
  })
}

export default function ProviderComments({
  providerSlug,
  providerName,
  providerImage,
  initialData,
}: Props) {
  const formColRef = useRef<HTMLDivElement>(null)
  const listColRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const maxDepth = initialData?.maxDepth ?? DEFAULT_MAX_DEPTH
  const [comments, setComments] = useState<ProviderComment[]>(initialData?.comments ?? [])
  const [totalCount, setTotalCount] = useState<number>(initialData?.totalCount ?? 0)
  const [replyTarget, setReplyTarget] = useState<ReplyTarget | null>(null)

  const [authorName, setAuthorName] = useState('')
  const [authorEmail, setAuthorEmail] = useState('')
  const [content, setContent] = useState('')
  const [website, setWebsite] = useState('') // honeypot
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const hasComments = totalCount > 0

  const { recalculate } = useDualStickyColumns({
    leftRef: formColRef,
    rightRef: listColRef,
  })

  useEffect(() => {
    if (!hasComments) return
    const raf = window.requestAnimationFrame(() => {
      recalculate()
    })
    return () => window.cancelAnimationFrame(raf)
  }, [hasComments, comments, totalCount, replyTarget, recalculate])

  const handleReplyClick = (comment: ProviderComment) => {
    setReplyTarget({
      id: comment.id,
      authorName: comment.authorName,
      depth: comment.depth,
    })
    setError(null)
    setSuccessMessage(null)

    const formEl = document.getElementById('comment-form')
    if (formEl && window.innerWidth < 768) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    window.setTimeout(() => {
      textareaRef.current?.focus()
    }, 150)
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSuccessMessage(null)

    if (authorName.trim().length < 2) {
      setError('Ingresa tu nombre (mínimo 2 caracteres).')
      return
    }
    if (!authorEmail.includes('@')) {
      setError('Ingresa un correo electrónico válido.')
      return
    }
    if (content.trim().length < 3) {
      setError('Escribe tu comentario (mínimo 3 caracteres).')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch(
        `/api/providers/${encodeURIComponent(providerSlug)}/comments`,
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            authorName: authorName.trim(),
            authorEmail: authorEmail.trim(),
            content: content.trim(),
            parentId: replyTarget?.id ?? 0,
            website,
          }),
        }
      )

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(
          typeof data?.message === 'string' && data.message !== ''
            ? data.message
            : 'No se pudo enviar tu comentario. Intenta nuevamente.'
        )
        return
      }

      const returnedComment = data?.comment as ProviderComment | undefined
      const pendingNode: ProviderComment = {
        id: returnedComment?.id ?? Date.now(),
        parentId: replyTarget?.id ?? 0,
        depth: replyTarget ? replyTarget.depth + 1 : 0,
        authorName: returnedComment?.authorName ?? authorName.trim(),
        isProvider: false,
        content: returnedComment?.content ?? content.trim(),
        createdAt: returnedComment?.createdAt ?? new Date().toISOString(),
        replies: [],
        pending: true,
      }

      if (replyTarget) {
        setComments((prev) => appendReplyRecursive(prev, replyTarget.id, pendingNode))
      } else {
        setComments((prev) => [pendingNode, ...prev])
      }
      setTotalCount((prev) => prev + 1)
      setContent('')
      setReplyTarget(null)
      setSuccessMessage(
        typeof data?.message === 'string' && data.message !== ''
          ? data.message
          : 'Tu comentario fue enviado y quedará visible cuando sea aprobado.'
      )
    } catch {
      setError('Error de conexión al enviar el comentario.')
    } finally {
      setSubmitting(false)
    }
  }

  const renderCommentNode = (comment: ProviderComment) => {
    const canReply = !comment.pending && comment.depth < maxDepth - 1
    const dateLabel = formatCommentDate(comment.createdAt)
    const isNested = comment.depth > 0
    const avatarUrl =
      comment.authorAvatar || (comment.isProvider ? providerImage : null)

    return (
      <li
        key={comment.id}
        id={`comment-${comment.id}`}
        className={cn(
          isNested && 'ml-4 md:ml-7 border-l border-white/15 pl-3 md:pl-4'
        )}
      >
        <article
          className={cn(
            'rounded-2xl border p-4 transition-colors',
            comment.isProvider
              ? 'border-(--highlight-d)/40 bg-(--highlight-d)/10'
              : 'border-white/10 bg-white/5',
            comment.pending && 'border-amber-400/40 bg-amber-500/10'
          )}
        >
          <div className="comment-meta mb-2 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={comment.authorName}
                  width={36}
                  height={36}
                  unoptimized
                  className="h-9 w-9 shrink-0 rounded-full object-cover object-top ring-1 ring-white/20"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm text-white/65 ring-1 ring-white/15"
                >
                  <FontAwesomeIcon icon={faUser} />
                </span>
              )}

              <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="truncate text-sm font-semibold text-white">
                  {comment.authorName}
                </span>
                {comment.isProvider && (
                  <span className="rounded-full bg-(--highlight-d) px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#041926]">
                    Modelo
                  </span>
                )}
                {comment.pending && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                    <FontAwesomeIcon icon={faClock} className="text-[9px]" />
                    Pendiente de aprobación
                  </span>
                )}
                {dateLabel && (
                  <time
                    dateTime={comment.createdAt}
                    className="w-full text-xs font-light text-white/55"
                  >
                    {dateLabel}
                  </time>
                )}
              </div>
            </div>
          </div>

          <p className="whitespace-pre-line text-sm leading-relaxed text-white/90">
            {comment.content}
          </p>

          {canReply && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => handleReplyClick(comment)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-(--highlight-d) transition hover:text-white cursor-pointer"
              >
                <FontAwesomeIcon icon={faReply} />
                <span>Responder</span>
              </button>
            </div>
          )}
        </article>

        {comment.replies.length > 0 && (
          <ul className="mt-3 space-y-3">
            {comment.replies.map((reply) => renderCommentNode(reply))}
          </ul>
        )}
      </li>
    )
  }

  const formCard = (
    <div
      id="comment-form"
      className="rounded-2xl border border-white/10 bg-white/5 p-5 md:p-6"
    >
      <h2 className="mb-1 flex items-center gap-2 text-xl font-semibold">
        <FontAwesomeIcon icon={faComments} className="text-(--highlight-d)" />
        <span>
          {replyTarget
            ? `Responder a ${replyTarget.authorName}`
            : 'Deja un comentario'}
        </span>
      </h2>

      {replyTarget && (
        <div className="mb-3 flex items-center justify-between rounded-lg bg-(--highlight-d)/15 px-3 py-2 text-xs text-(--highlight-d)">
          <span>Respondiendo en el hilo de {replyTarget.authorName}</span>
          <button
            type="button"
            onClick={() => setReplyTarget(null)}
            className="inline-flex items-center gap-1 font-medium text-white/80 hover:text-white cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} />
            <span>Cancelar</span>
          </button>
        </div>
      )}

      <div className="mb-4 flex items-start gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs text-white/75">
        <FontAwesomeIcon icon={faCircleInfo} className="mt-0.5 shrink-0 text-(--highlight-d)" />
        <span>
          Todos los comentarios son revisados y aprobados por {providerName} antes de publicarse.
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {/* Honeypot anti-spam */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="comment-website">Website</label>
          <input
            id="comment-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="comment-author-name" className="mb-1 block text-xs text-white/70">
            Nombre *
          </label>
          <input
            id="comment-author-name"
            type="text"
            required
            maxLength={60}
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            placeholder="Tu nombre o apodo"
            className="w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-(--highlight-d) focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="comment-author-email" className="mb-1 block text-xs text-white/70">
            Email * <span className="text-white/45">(no será publicado)</span>
          </label>
          <input
            id="comment-author-email"
            type="email"
            required
            value={authorEmail}
            onChange={(e) => setAuthorEmail(e.target.value)}
            placeholder="tu@correo.com"
            className="w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-(--highlight-d) focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="comment-content" className="mb-1 block text-xs text-white/70">
            Comentario *
          </label>
          <textarea
            ref={textareaRef}
            id="comment-content"
            required
            rows={4}
            maxLength={1500}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Comparte tu experiencia o haz una pregunta respetuosa..."
            className="w-full rounded-xl border border-white/15 bg-black/25 px-3.5 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-(--highlight-d) focus:outline-none resize-y"
          />
        </div>

        {error && (
          <p className="rounded-xl border border-red-400/30 bg-red-500/15 px-3 py-2 text-xs text-red-200">
            {error}
          </p>
        )}

        {successMessage && (
          <p className="flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-200">
            <FontAwesomeIcon icon={faCheckCircle} className="mt-0.5 shrink-0" />
            <span>{successMessage}</span>
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="cta cta-bg w-full disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {submitting ? 'Enviando...' : replyTarget ? 'Enviar respuesta' : 'Enviar comentario'}
        </button>
      </form>
    </div>
  )

  if (!hasComments) {
    return (
      <div className="mx-auto max-w-xl">
        {formCard}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Left sticky column: comment form */}
      <div ref={formColRef} className="md:col-span-5 md:sticky">
        {formCard}
      </div>

      {/* Right sticky column: nested comments list (up to 4 levels) */}
      <div ref={listColRef} className="md:col-span-7 md:sticky">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="text-xl font-semibold">
            {totalCount === 1 ? '1 Comentario' : `${totalCount} Comentarios`}
          </h3>
          <a
            href="#comment-form"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white md:hidden"
          >
            <FontAwesomeIcon icon={faComments} />
            <span>Comentar</span>
          </a>
        </div>

        <ul className="space-y-4">
          {comments.map((comment) => renderCommentNode(comment))}
        </ul>
      </div>
    </div>
  )
}
