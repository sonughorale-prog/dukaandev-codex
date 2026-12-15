import cron from "node-cron";
import { db } from "./db.js";
import { createApp } from "./app.js";
import { runSundayReminderJob } from "./reminders.js";

const port = Number(process.env.PORT ?? 3001);
createApp(db).listen(port, () => console.info(`DukaanDev API listening on http://localhost:${port}`));
cron.schedule("0 9 * * 0", () => console.info("Sunday reminder job:", runSundayReminderJob(db)), { timezone: "Asia/Kolkata" });
