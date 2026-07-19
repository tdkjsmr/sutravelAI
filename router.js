const crypto = require("crypto");
const path = require("path");
const Router = require("@koa/router");
const multer = require("@koa/multer");

const { env } = require("@/config/default");
const authority = require("@/config/auth");
const adminAuth = require("@/config/adminAuth");
const user = require("@/controller/user");
const chat = require("@/controller/chat");
const deepseek = require("@/controller/deepseek");
const calltool = require("@/controller/callTool");
const goods = require("@/controller/goods");
const complaint = require("@/controller/complaint");
const zhipu = require("@/controller/zhipuai");
const chatHistory = require("@/controller/chatHistory");
const file = require("@/controller/file");

const router = new Router();

const storage = multer.diskStorage({
    destination: (_request, _file, callback) => callback(null, env.uploadDir),
    filename: (_request, fileInfo, callback) => {
        const extension = path.extname(fileInfo.originalname).toLowerCase();
        callback(null, `${crypto.randomUUID()}${extension}`);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: env.uploadMaxMb * 1024 * 1024, files: 1 },
    fileFilter: (_request, fileInfo, callback) => {
        const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
        callback(null, allowedTypes.has(fileInfo.mimetype));
    },
});

router.get("/health", async (ctx) => {
    ctx.send({ status: "ok" });
});

router.post("/login", user.login);
router.post("/chatMessage", authority, chat.chatMessageToAI);
router.post("/deepseekMessage", authority, deepseek.chatMessageToAI);
router.post("/deepseeekMessage", authority, deepseek.chatMessageToAI);
router.post("/create-images", authority, zhipu.createImages);
router.post("/searchGoods", authority, goods.searchGoods);
router.post("/queryGoodsDetails", authority, goods.queryGoodsDetails);
router.post("/queryTrainTickets", authority, calltool.queryTrainTickets);
router.get("/queryWeather", authority, calltool.queryWeather);
router.post("/uploadFile", authority, upload.single("file"), file.uploadFile);
router.post("/addComplaint", authority, complaint.addComplaint);
router.get("/addGoods", authority, adminAuth, goods.addGoods);
router.post("/save-chat-history", authority, chatHistory.saveChatHistory);
router.get("/fetch-chat-history", authority, chatHistory.fetchChatHistory);
router.get("/online-chat-history", authority, chatHistory.onliChatHistory);

module.exports = router;
