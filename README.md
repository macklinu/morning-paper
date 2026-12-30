# morning-paper

## Local development

Start Printing Press locally without a Cloudflare account:

```sh
pnpm install
pnpm dev
```

Check startup with `curl -i http://localhost:8787/health`.

## PDF story preview

Run `pnpm --filter @morning-paper/printing-press preview` and open
<http://127.0.0.1:8788/>. When developing remotely, open the same URL through
your SSH proxy.

Add an entry to `apps/printing-press/preview/stories.tsx` with an ID, a label,
and a render function that passes fixture props to your section. Select the story
in the sidebar. The preview regenerates its PDF on save without changing the
selected story.
