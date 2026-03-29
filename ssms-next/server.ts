import { createServer } from "node:http";

import next from "next";

import { initializeJobs } from "@/lib/jobs";

const dev = process.env.NODE_ENV !== "production";
const port = Number(process.env.PORT ?? 3000);
const app = next({ dev, hostname: "0.0.0.0", port });
const handle = app.getRequestHandler();

async function bootstrap() {
  await app.prepare();
  await initializeJobs();

  createServer((req, res) => {
    void handle(req, res);
  }).listen(port, "0.0.0.0", () => {
    console.log(`SSMS Next listening on http://0.0.0.0:${port}`);
  });
}

bootstrap().catch((error) => {
  console.error("Failed to bootstrap server", error);
  process.exit(1);
});
