import cron from "node-cron";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "./db.js";
import { createApp } from "./app.js";
import { runSundayReminderJob } from "./reminders.js";

const port = Number(process.env.PORT ?? 3001);
const webRoot = fileURLToPath(new URL("../../web/dist/", import.meta.url));
const app = createApp(db);
app.use(express.static(webRoot));
app.use((req, res, next) => {
  if (req.method !== "GET" || req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(webRoot, "index.html"), (error) => { if (error) next(error); });
});
app.listen(port, () => console.info(`DukaanDev listening on http://localhost:${port}`));
cron.schedule("0 9 * * 0", () => console.info("Sunday reminder job:", runSundayReminderJob(db)), { timezone: "Asia/Kolkata" });
