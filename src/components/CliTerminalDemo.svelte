<script lang="ts">
  import { onMount } from 'svelte';
  import { Copy, Check, Play } from 'lucide-svelte';

  interface Demo {
    id: string;
    label: string;
    command: string;
    output: string[];
    status: string;
  }

  const demos: Demo[] = [
    {
      id: 'format',
      label: 'format --sort',
      command: 'echo \'{"z":1,"a":{"d":true,"b":"ok"}}\' | npx jsontom format --sort',
      output: [
        '{',
        '  "a": {',
        '    "b": "ok",',
        '    "d": true',
        '  },',
        '  "z": 1',
        '}',
      ],
      status: 'Exit 0 · Formatted & sorted recursively in 4ms',
    },
    {
      id: 'to-ts',
      label: 'to-ts',
      command: 'npx jsontom to-ts user.json --root UserProfile',
      output: [
        'export interface UserProfile {',
        '  id: number;',
        '  email: string;',
        '  roles: string[];',
        '  active: boolean;',
        '}',
      ],
      status: 'Exit 0 · Generated TypeScript interfaces from user.json',
    },
    {
      id: 'redact',
      label: 'redact',
      command: 'npx jsontom redact prod-log.json',
      output: [
        '{',
        '  "user": "[REDACTED_EMAIL]",',
        '  "apiKey": "[REDACTED]",',
        '  "token": "[REDACTED]",',
        '  "status": "ok"',
        '}',
      ],
      status: 'Exit 0 · Masked 3 sensitive fields locally',
    },
    {
      id: 'validate',
      label: 'validate (CI)',
      command: 'npx jsontom validate config.json',
      output: [
        '✓ Valid RFC 8259 JSON (config.json · 412 bytes · depth 3)',
      ],
      status: 'Exit 0 · Ready for GitHub Actions & pre-commit hooks',
    },
  ];

  let activeIdx = $state(0);
  let typedChars = $state(0);
  let showOutput = $state(false);
  let copied = $state(false);
  let timerId: ReturnType<typeof setInterval> | undefined;

  const activeDemo = $derived(demos[activeIdx]);
  const typedCommand = $derived(activeDemo.command.slice(0, typedChars));

  function startTyping(idx: number) {
    if (timerId) clearInterval(timerId);
    activeIdx = idx;
    typedChars = 0;
    showOutput = false;

    const full = demos[idx].command;
    timerId = setInterval(() => {
      if (typedChars < full.length) {
        typedChars += 2;
      } else {
        if (timerId) clearInterval(timerId);
        showOutput = true;
      }
    }, 22);
  }

  async function copyCommand() {
    try {
      await navigator.clipboard.writeText(activeDemo.command);
      copied = true;
      setTimeout(() => (copied = false), 1500);
    } catch {
      // clipboard unavailable
    }
  }

  onMount(() => {
    startTyping(0);
    return () => {
      if (timerId) clearInterval(timerId);
    };
  });
</script>

<div class="overflow-hidden rounded-xl border border-surface-700 bg-surface-950 shadow-lg">
  <!-- Window Header + Interactive Command Tabs -->
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3.5 py-2.5">
    <div class="flex flex-wrap items-center gap-1.5">
      <div class="mr-2 hidden sm:flex items-center gap-1.5" aria-hidden="true">
        <span class="h-2.5 w-2.5 rounded-full bg-red-500/70"></span>
        <span class="h-2.5 w-2.5 rounded-full bg-amber-500/70"></span>
        <span class="h-2.5 w-2.5 rounded-full bg-emerald-500/70"></span>
      </div>
      {#each demos as demo, i (demo.id)}
        <button
          type="button"
          onclick={() => startTyping(i)}
          class="inline-flex min-h-8 items-center rounded-md px-2.5 py-1 font-mono text-xs transition-colors cursor-pointer {activeIdx === i
            ? 'border border-accent-border bg-accent-soft text-accent-text font-medium'
            : 'border border-transparent text-ink-secondary hover:bg-surface-800 hover:text-ink-primary'}"
        >
          {demo.label}
        </button>
      {/each}
    </div>

    <div class="flex items-center gap-1.5">
      <button
        type="button"
        onclick={() => startTyping(activeIdx)}
        class="inline-flex min-h-8 items-center gap-1 rounded-md border border-surface-700 bg-surface-850 px-2.5 py-1 text-xs text-ink-secondary hover:border-accent-border hover:text-ink-primary transition-colors cursor-pointer"
        title="Replay terminal animation"
      >
        <Play class="h-3 w-3" />
        <span>Replay</span>
      </button>
      <button
        type="button"
        onclick={copyCommand}
        class="inline-flex min-h-8 items-center gap-1 rounded-md border border-surface-700 bg-surface-850 px-2.5 py-1 text-xs text-ink-secondary hover:border-accent-border hover:text-ink-primary transition-colors cursor-pointer"
      >
        {#if copied}
          <Check class="h-3.5 w-3.5 text-emerald-400" />
          <span class="text-emerald-400">Copied</span>
        {:else}
          <Copy class="h-3.5 w-3.5" />
          <span>Copy</span>
        {/if}
      </button>
    </div>
  </div>

  <!-- Animated Terminal Body -->
  <div class="min-h-[215px] p-4 sm:p-5 font-mono text-xs leading-relaxed space-y-3">
    <div class="flex items-start gap-2 text-ink-primary break-all">
      <span class="select-none text-emerald-400 font-semibold">$</span>
      <span>
        {typedCommand}{#if !showOutput}<span class="inline-block h-3.5 w-2 translate-y-0.5 bg-accent-hover animate-pulse"></span>{/if}
      </span>
    </div>

    {#if showOutput}
      <pre class="overflow-x-auto rounded-md border border-surface-700/70 bg-surface-900/70 p-3 text-emerald-300">{activeDemo.output.join('\n')}</pre>
    {/if}
  </div>

  <!-- Status Footer -->
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-4 py-2 font-mono text-xs text-ink-muted">
    <span class={showOutput ? 'text-emerald-400' : 'text-ink-muted'}>
      {showOutput ? activeDemo.status : 'Running locally via Node.js...'}
    </span>
    <span>0 dependencies · Node 18+</span>
  </div>
</div>
