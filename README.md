# Error Pages

## How to Apply

1. React/Preact (Vite)

```js
import './components/err-404.js';

export default function NotFoundPage() {
  return <err-404 home-href="/" />;
}
```

2. Vue

```js
<script setup>
import './components/err-500.js';
</script>

<template>
  <err-500 home-href="/" @retry="handleRetry" />
</template>
```

3. Astro

```js
---
---
<err-404 home-href="/"></err-404>
<script>
  import '../components/err-404.js';
</script>
```

## How To Run

1. Using Node / npx (Fastest)

```bash
npx serve .
```

2. VS Code

Open Index.html in Integrated Browser


