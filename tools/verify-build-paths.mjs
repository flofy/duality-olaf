import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const dist = resolve(root, "apps/web/dist");
const deployments = [
  { name: "Netlify root", base: "/" },
  { name: "GitHub Pages subpath", base: "/duality-olaf/" },
];

for (const deployment of deployments) {
  const env = { ...process.env };
  if (deployment.base === "/") {
    delete env.VITE_BASE_PATH;
  } else {
    env.VITE_BASE_PATH = deployment.base;
  }

  const build = spawnSync("pnpm", ["--filter", "@duality/web", "build"], {
    cwd: root,
    env,
    stdio: "inherit",
  });
  assert.equal(
    build.status,
    0,
    `${deployment.name} build failed (exit code: ${build.status})`,
  );

  const htmlPath = resolve(dist, "index.html");
  const manifestPath = resolve(dist, "manifest.webmanifest");
  const serviceWorkerPath = resolve(dist, "sw.js");
  assert.ok(existsSync(htmlPath), `${deployment.name}: index.html is missing`);
  assert.ok(
    existsSync(manifestPath),
    `${deployment.name}: manifest is missing`,
  );
  assert.ok(
    existsSync(serviceWorkerPath),
    `${deployment.name}: generated service worker is missing`,
  );

  const html = readFileSync(htmlPath, "utf8");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const assetUrls = [
    ...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g),
  ].map((match) => match[1]);

  assert.ok(
    assetUrls.length > 0,
    `${deployment.name}: no JS/CSS assets found in HTML`,
  );
  for (const url of assetUrls) {
    assert.ok(
      url.startsWith(deployment.base),
      `${deployment.name}: asset URL ${url} must start with ${deployment.base}`,
    );
  }

  assert.equal(
    manifest.start_url,
    deployment.base,
    `${deployment.name}: manifest start_url must match the deployment base`,
  );
  assert.equal(
    manifest.scope,
    deployment.base,
    `${deployment.name}: manifest scope must match the deployment base`,
  );

  console.log(
    `✓ ${deployment.name}: assets, manifest and service worker are correctly based at ${deployment.base}`,
  );
}
