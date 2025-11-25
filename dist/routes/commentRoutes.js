"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const commentController_1 = require("../controllers/commentController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
router.route('/')
    .post(auth_1.protect, commentController_1.createComment);
router.route('/post/:postId')
    .get(commentController_1.getComments);
router.route('/:id')
    .put(auth_1.protect, commentController_1.updateComment)
    .delete(auth_1.protect, commentController_1.deleteComment);
exports.default = router;
