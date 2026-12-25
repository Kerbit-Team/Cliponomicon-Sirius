// Creates, updates, reads and comments on the GitLab merge request of the current branch.
// Runs inside the dev container through `./run mr`, which passes GITLAB_URL, GITLAB_TOKEN,
// SIRIUS_BRANCH and the project path. The description, or the comment, is read from stdin.
import { text } from 'node:stream/consumers';
import { parseArgs } from 'node:util';

const { GITLAB_URL, GITLAB_TOKEN, SIRIUS_GITLAB_PROJECT } = process.env;
const TARGET_BRANCH = 'develop';

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    title: { type: 'string' },
    branch: { type: 'string' },
    reviewer: { type: 'string' },
    file: { type: 'string' },
    line: { type: 'string' },
    draft: { type: 'boolean', default: false },
    ready: { type: 'boolean', default: false },
  },
});
// --branch reads another branch's merge request, for a review done in detached HEAD.
const SIRIUS_BRANCH = values.branch ?? process.env.SIRIUS_BRANCH;

function fail(message) {
  console.error(`mr: ${message}`);
  process.exit(1);
}

if (!GITLAB_URL || !GITLAB_TOKEN) {
  fail('faltan GITLAB_URL o GITLAB_TOKEN en settings.env (docs/rules/environment.md).');
}
if (!SIRIUS_BRANCH || !SIRIUS_GITLAB_PROJECT) {
  fail('no hay rama actual; en modo detached, pasa --branch <rama>.');
}

const projectUrl = `${GITLAB_URL.replace(/\/+$/, '')}/api/v4/projects/${encodeURIComponent(
  SIRIUS_GITLAB_PROJECT,
)}`;

async function api(method, path, body) {
  const response = await fetch(`${projectUrl}${path}`, {
    method,
    headers: {
      'PRIVATE-TOKEN': GITLAB_TOKEN,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = await response.json().catch(() => undefined);
  if (!response.ok) {
    const reason =
      payload?.error_description ?? JSON.stringify(payload?.message ?? payload?.error ?? '');
    fail(`${method} ${path} respondió ${response.status}: ${reason}`);
  }
  return payload;
}

async function findMergeRequest() {
  const query = new URLSearchParams({ source_branch: SIRIUS_BRANCH, state: 'opened' });
  const [mergeRequest] = await api('GET', `/merge_requests?${query}`);
  return mergeRequest;
}

async function requireMergeRequest() {
  const mergeRequest = await findMergeRequest();
  if (!mergeRequest) {
    fail(`la rama ${SIRIUS_BRANCH} no tiene una merge request abierta.`);
  }
  return mergeRequest;
}

async function reviewerId(username) {
  const users = await api('GET', `/users?search=${encodeURIComponent(username)}`);
  const user = users.find((candidate) => candidate.username === username.toLowerCase());
  if (!user) {
    fail(`no hay ningún usuario «${username}» en el proyecto.`);
  }
  return user.id;
}

async function readStdin() {
  if (process.stdin.isTTY) {
    return undefined;
  }
  const description = (await text(process.stdin)).trim();
  return description === '' ? undefined : description;
}

function withDraft(title, draft) {
  const bare = title.replace(/^\s*(\[draft\]|draft:|\(draft\))\s*/i, '');
  return draft ? `Draft: ${bare}` : bare;
}

function summary(mergeRequest) {
  const reviewers = mergeRequest.reviewers.map((reviewer) => reviewer.username).join(', ');
  return [
    `!${mergeRequest.iid}  ${mergeRequest.title}`,
    `Estado: ${mergeRequest.state}${mergeRequest.draft ? ' (borrador)' : ''}`,
    `Rama: ${mergeRequest.source_branch} -> ${mergeRequest.target_branch}`,
    `Revisa: ${reviewers || 'nadie'}`,
    `Squash: ${mergeRequest.squash ? 'sí' : 'no'}`,
    mergeRequest.web_url,
  ].join('\n');
}

// GitLab only takes a line the merge request adds or changes, and it needs the commits of the diff,
// which come with the merge request itself and not with the list `findMergeRequest` reads.
async function diffPosition(iid, file, line) {
  const { diff_refs: refs } = await api('GET', `/merge_requests/${iid}`);
  return {
    position_type: 'text',
    base_sha: refs.base_sha,
    start_sha: refs.start_sha,
    head_sha: refs.head_sha,
    old_path: file,
    new_path: file,
    new_line: Number(line),
  };
}

const [command] = positionals;

if (command === 'create') {
  if (!values.title) {
    fail('create necesita --title.');
  }
  if (await findMergeRequest()) {
    fail(`la rama ${SIRIUS_BRANCH} ya tiene una merge request abierta; usa update.`);
  }
  const description = await readStdin();
  if (!description) {
    fail('create necesita la descripción por la entrada estándar.');
  }
  const created = await api('POST', '/merge_requests', {
    source_branch: SIRIUS_BRANCH,
    target_branch: TARGET_BRANCH,
    title: withDraft(values.title, values.draft),
    description,
    squash: true,
    remove_source_branch: true,
    ...(values.reviewer ? { reviewer_ids: [await reviewerId(values.reviewer)] } : {}),
  });
  console.log(summary(created));
} else if (command === 'update') {
  const current = await requireMergeRequest();
  const description = await readStdin();
  const changes = {};
  if (description) {
    changes.description = description;
  }
  if (values.title || values.draft || values.ready) {
    const draft = values.ready ? false : values.draft || current.draft;
    changes.title = withDraft(values.title ?? current.title, draft);
  }
  if (values.reviewer) {
    changes.reviewer_ids = [await reviewerId(values.reviewer)];
  }
  if (Object.keys(changes).length === 0) {
    fail('update no tiene nada que cambiar: --title, --reviewer, --draft, --ready o descripción.');
  }
  console.log(summary(await api('PUT', `/merge_requests/${current.iid}`, changes)));
} else if (command === 'show') {
  const current = await requireMergeRequest();
  console.log(`${summary(current)}\n\n${current.description ?? ''}`);
} else if (command === 'comment') {
  const { file, line } = values;
  if ((file === undefined) !== (line === undefined)) {
    fail('comment necesita --file y --line juntos, o ninguno para un comentario general.');
  }
  if (line !== undefined && !/^[1-9]\d*$/.test(line)) {
    fail(`--line es un número de línea, no «${line}».`);
  }
  const comment = await readStdin();
  if (!comment) {
    fail('comment necesita el texto por la entrada estándar.');
  }
  const current = await requireMergeRequest();
  const discussion = await api('POST', `/merge_requests/${current.iid}/discussions`, {
    body: comment,
    ...(file ? { position: await diffPosition(current.iid, file, line) } : {}),
  });
  console.log(`${current.web_url}#note_${discussion.notes[0].id}`);
} else if (command === 'comments') {
  const current = await requireMergeRequest();
  const discussions = await api('GET', `/merge_requests/${current.iid}/discussions?per_page=100`);
  const open = discussions.filter((discussion) =>
    discussion.notes.some((note) => !note.system && (!note.resolvable || !note.resolved)),
  );
  if (open.length === 0) {
    console.log('Sin comentarios abiertos.');
  }
  for (const discussion of open) {
    const [first] = discussion.notes;
    const position = first.position
      ? `${first.position.new_path}:${first.position.new_line ?? first.position.old_line}`
      : 'general';
    console.log(`--- ${position}`);
    for (const note of discussion.notes.filter((candidate) => !candidate.system)) {
      console.log(`${note.author.username}: ${note.body}`);
    }
  }
} else {
  fail(
    'uso: ./run mr create|update|show|comments [--title T] [--reviewer U]\n' +
      '         [--draft|--ready] [--branch R]\n' +
      '     ./run mr comment [--file F --line N] [--branch R]',
  );
}
