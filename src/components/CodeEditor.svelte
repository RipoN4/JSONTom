<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { EditorState, Compartment } from '@codemirror/state';
  import {
    EditorView,
    keymap,
    lineNumbers,
    highlightActiveLine,
    highlightActiveLineGutter,
    placeholder as cmPlaceholder,
    drawSelection,
  } from '@codemirror/view';
  import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
  import {
    syntaxHighlighting,
    HighlightStyle,
    foldGutter,
    foldKeymap,
    bracketMatching,
  } from '@codemirror/language';
  import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
  import { json } from '@codemirror/lang-json';
  import { yaml } from '@codemirror/lang-yaml';
  import { javascript } from '@codemirror/lang-javascript';
  import { tags as t } from '@lezer/highlight';

  export type EditorLang = 'json' | 'yaml' | 'typescript' | 'text';

  let {
    value = $bindable(''),
    lang = 'json',
    readonly = false,
    placeholder = 'Paste JSON here or drag & drop a file...',
    wordWrap = true,
    ariaLabel = 'Code editor',
    onchange,
  }: {
    value?: string;
    lang?: EditorLang;
    readonly?: boolean;
    placeholder?: string;
    wordWrap?: boolean;
    ariaLabel?: string;
    onchange?: (next: string) => void;
  } = $props();

  let container: HTMLDivElement | undefined = $state();
  let view: EditorView | undefined;
  let isDragging = $state(false);

  const langCompartment = new Compartment();
  const readOnlyCompartment = new Compartment();
  const wrapCompartment = new Compartment();

  const studioHighlight = HighlightStyle.define([
    { tag: t.propertyName, color: 'var(--syn-key)' },
    { tag: t.string, color: 'var(--syn-string)' },
    { tag: t.number, color: 'var(--syn-number)' },
    { tag: t.bool, color: 'var(--syn-bool)' },
    { tag: t.null, color: 'var(--syn-null)' },
    { tag: t.keyword, color: 'var(--syn-bool)' },
    { tag: t.typeName, color: 'var(--syn-key)' },
    { tag: t.punctuation, color: 'var(--syn-punct)' },
    { tag: t.comment, color: 'var(--text-muted)', fontStyle: 'italic' },
  ]);

  function getLangExtension(l: EditorLang) {
    if (l === 'json') return json();
    if (l === 'yaml') return yaml();
    if (l === 'typescript') return javascript({ typescript: true });
    return [];
  }

  onMount(() => {
    if (!container) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        drawSelection(),
        history(),
        foldGutter(),
        bracketMatching(),
        highlightSelectionMatches(),
        syntaxHighlighting(studioHighlight),
        cmPlaceholder(placeholder),
        langCompartment.of(getLangExtension(lang)),
        readOnlyCompartment.of(EditorState.readOnly.of(readonly)),
        wrapCompartment.of(wordWrap ? EditorView.lineWrapping : []),
        EditorView.contentAttributes.of({ 'aria-label': ariaLabel }),
        keymap.of([
          ...defaultKeymap,
          ...historyKeymap,
          ...foldKeymap,
          ...searchKeymap,
          indentWithTab,
        ]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            const next = update.state.doc.toString();
            if (next !== value) {
              value = next;
              onchange?.(next);
            }
          }
        }),
      ],
    });

    view = new EditorView({
      state,
      parent: container,
    });
  });

  // Sync external value changes into CodeMirror
  $effect(() => {
    if (!view) return;
    const current = view.state.doc.toString();
    if (value !== current) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  });

  // Sync language changes
  $effect(() => {
    if (!view) return;
    view.dispatch({
      effects: langCompartment.reconfigure(getLangExtension(lang)),
    });
  });

  // Sync readonly changes
  $effect(() => {
    if (!view) return;
    view.dispatch({
      effects: readOnlyCompartment.reconfigure(EditorState.readOnly.of(readonly)),
    });
  });

  // Sync wordWrap changes
  $effect(() => {
    if (!view) return;
    view.dispatch({
      effects: wrapCompartment.reconfigure(wordWrap ? EditorView.lineWrapping : []),
    });
  });

  onDestroy(() => {
    view?.destroy();
  });

  function handleDrop(e: DragEvent) {
    if (readonly) return;
    e.preventDefault();
    isDragging = false;
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        value = reader.result;
        onchange?.(reader.result);
      }
    };
    reader.readAsText(file);
  }
</script>

<div
  class="relative h-full w-full min-h-0 overflow-hidden bg-surface-850 {isDragging
    ? 'ring-1 ring-inset ring-accent'
    : ''}"
  ondragover={(e) => {
    if (!readonly) {
      e.preventDefault();
      isDragging = true;
    }
  }}
  ondragleave={() => (isDragging = false)}
  ondrop={handleDrop}
  role="region"
  aria-label={ariaLabel}
>
  <div bind:this={container} class="h-full w-full"></div>
  {#if isDragging}
    <div class="pointer-events-none absolute inset-0 flex items-center justify-center bg-surface-950/80 backdrop-blur-[1px]">
      <div class="rounded-md border border-accent-border bg-accent-soft px-4 py-2 font-mono text-xs text-accent-text">
        Drop file to load into editor
      </div>
    </div>
  {/if}
</div>
