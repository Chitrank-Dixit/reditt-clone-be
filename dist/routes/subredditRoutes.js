"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const subredditController_1 = require("../controllers/subredditController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
router.route('/')
    .post(auth_1.protect, subredditController_1.createSubreddit)
    .get(subredditController_1.getSubreddits);
router.route('/:id')
    .get(subredditController_1.getSubreddit)
    .put(auth_1.protect, subredditController_1.updateSubreddit)
    .delete(auth_1.protect, subredditController_1.deleteSubreddit);
exports.default = router;
