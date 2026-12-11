<script lang="ts">
  import { CheckCircle2, AlertTriangle, XCircle, ChevronDown } from 'lucide-svelte';
  import CodeEditor from '@/components/CodeEditor.svelte';
  import CrossToolSyncBar from '@/components/CrossToolSyncBar.svelte';
  import { validateAwsIamPolicy } from '@/lib/engines/phase6-inspectors';

  const TEMPLATES: Record<string, string> = {
    'S3 Read-Only': JSON.stringify(
      {
        Version: '2012-10-17',
        Statement: [
          {
            Sid: 'AllowS3Read',
            Effect: 'Allow',
            Action: ['s3:GetObject', 's3:ListBucket'],
            Resource: ['arn:aws:s3:::my-bucket', 'arn:aws:s3:::my-bucket/*'],
          },
        ],
      },
      null,
      2
    ),
    'Admin Wildcard (Risky)': JSON.stringify(
      {
        Version: '2012-10-17',
        Statement: [
          {
            Sid: 'FullAdmin',
            Effect: 'Allow',
            Action: '*',
            Resource: '*',
          },
        ],
      },
      null,
      2
    ),
    'DynamoDB CRUD': JSON.stringify(
      {
        Version: '2012-10-17',
        Statement: [
          {
            Sid: 'DynamoTableAccess',
            Effect: 'Allow',
            Action: ['dynamodb:GetItem', 'dynamodb:PutItem', 'dynamodb:Query', 'dynamodb:UpdateItem'],
            Resource: 'arn:aws:dynamodb:us-east-1:123456789012:table/Orders',
          },
        ],
      },
      null,
      2
    ),
  };

  let input = $state(TEMPLATES['Admin Wildcard (Risky)']);
  const report = $derived(validateAwsIamPolicy(input));
</script>

<div class="flex h-full flex-1 flex-col min-h-0 overflow-hidden">
  <div class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-700 bg-surface-900 px-3 py-2 select-none">
    <div class="flex flex-wrap items-center gap-1.5">
      <span class="font-mono text-[10px] uppercase text-ink-muted pr-1">Templates:</span>
      {#each Object.keys(TEMPLATES) as name}
        <button type="button" onclick={() => (input = TEMPLATES[name])} class="h-7 rounded-md border border-surface-700 bg-surface-850 px-2.5 font-mono text-[11px] text-ink-secondary hover:border-accent-border hover:text-ink-primary cursor-pointer">
          {name}
        </button>
      {/each}
    </div>

    <div class="font-mono text-xs">
      {#if report.parseError || !report.valid}
        <span class="rounded px-2 py-0.5 pill-err">Invalid Policy</span>
      {:else if report.findings.length > 0}
        <span class="rounded px-2 py-0.5 pill-warn">Valid · {report.findings.length} Security Warning{report.findings.length > 1 ? 's' : ''}</span>
      {:else}
        <span class="rounded px-2 py-0.5 pill-ok">Valid Least-Privilege Policy</span>
      {/if}
    </div>
  </div>

  <div class="grid flex-1 min-h-0 overflow-hidden lg:grid-cols-[1fr_360px] lg:divide-x divide-surface-700">
    <div class="flex flex-col min-h-0 overflow-hidden">
      <CodeEditor bind:value={input} lang="json" ariaLabel="AWS IAM Policy JSON" />
    </div>

    <div class="flex flex-col min-h-0 overflow-auto bg-surface-900 p-4 space-y-3 border-t lg:border-t-0 border-surface-700">
      <div class="flex items-center justify-between">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Policy Audit</span>
        <span class="font-mono text-[11px] text-ink-muted">{report.statementCount} statement{report.statementCount === 1 ? '' : 's'}</span>
      </div>

      {#if report.parseError}
        <div class="rounded-md px-3 py-2 font-mono text-xs pill-err">{report.parseError}</div>
      {:else if report.findings.length === 0}
        <div class="rounded-lg p-3.5 pill-ok space-y-1">
          <div class="flex items-center gap-2 text-xs font-semibold"><CheckCircle2 class="h-4 w-4" /> Policy looks clean</div>
          <p class="text-xs opacity-90">Valid AWS IAM structure, proper ARNs, and no broad wildcard Allow statements detected.</p>
        </div>
      {:else}
        {#each report.findings as f}
          <div class="rounded-lg p-3 space-y-1 {f.severity === 'error' ? 'pill-err' : 'pill-warn'}">
            <div class="flex items-center gap-1.5 font-mono text-[11px] font-semibold">
              {#if f.severity === 'error'}<XCircle class="h-3.5 w-3.5 shrink-0" />{:else}<AlertTriangle class="h-3.5 w-3.5 shrink-0" />{/if}
              <span>{f.statement}</span>
            </div>
            <p class="text-xs leading-relaxed opacity-95">{f.message}</p>
          </div>
        {/each}
      {/if}
    </div>
  </div>

  <CrossToolSyncBar currentSlug="aws-iam-json-validator" getPayload={() => input} />
  <div class="flex items-center justify-between border-t border-surface-700 bg-surface-900 px-3 py-2 font-mono text-[11px] text-ink-muted select-none">
    <span>AWS IAM Structural & Least-Privilege Linter</span>
    <a href="#tool-guide" class="inline-flex items-center gap-1 text-ink-secondary hover:text-ink-primary"><span>Guide</span><ChevronDown class="h-3 w-3" /></a>
  </div>
</div>
