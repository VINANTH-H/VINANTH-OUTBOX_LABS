"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables (like passwords and ports) from a .env file
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json({ limit: '50mb' }));
app.use(express_1.default.urlencoded({ limit: '50mb', extended: true }));
const schedule_1 = require("./routes/schedule");
const emails_1 = require("./routes/emails");
// API Routes
app.use('/api/schedule', schedule_1.scheduleRouter);
app.use('/api/emails', emails_1.emailsRouter);
// A simple test route
app.get('/', (req, res) => {
    res.json({ message: 'ReachInbox Scheduler API is running!' });
});
// Start the server (and initialize the queue workers!)
require("./queues/emailQueue");
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
//# sourceMappingURL=index.js.map