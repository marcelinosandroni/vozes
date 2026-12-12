<script lang="ts">
  import type { Question } from '$features/perguntas/domain/questions';

  /** One row in the list. A real button: focusable, Enter and Space work. */
  let { question, onopen }: { question: Question; onopen: (id: string) => void } = $props();
</script>

<button
  type="button"
  class="card"
  data-question-id={question.id}
  onclick={() => onopen(question.id)}
>
  <span class="text">{question.question}</span>
  <span class="hint" aria-hidden="true">abrir</span>
</button>

<style>
  .card {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 18px;
    width: 100%;
    min-height: 44px;
    padding: 16px 20px;
    text-align: left;
    background: var(--color-card);
    border: 1px solid var(--color-line);
    border-radius: 12px;
    color: var(--color-ink);
    cursor: pointer;
    font-family: var(--font-sans);
    font-size: 0.98rem;
    line-height: 1.45;
    box-shadow: 0 14px 30px -26px color-mix(in oklab, var(--color-ink) 55%, transparent);
  }

  .card:hover {
    border-color: var(--color-gold);
  }

  .text {
    min-width: 0;
  }

  .hint {
    flex: none;
    font-size: 0.6875rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-muted);
  }
</style>
