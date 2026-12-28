import { settings } from "./config.js";
import { createApp } from "./app.js";
const { PORT } = settings();
createApp().listen(PORT, () => console.log("API listening on " + PORT));
