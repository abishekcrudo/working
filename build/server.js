var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
const app = express();
// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// --------------------
// MongoDB Connection
// --------------------
mongoose
    .connect("mongodb+srv://abishekcrudo_db_user:Uv4RSK5h6QQzKAYK@cluster0.wochexn.mongodb.net/?appName=Cluster0")
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log("DB Error:", err));
// --------------------
// Schema
// --------------------
const transactionSchema = new mongoose.Schema({
    amount: String,
    description: String,
    category: String,
    type: String,
    createdAt: {
        type: Date,
        default: Date.now,
    },
});
const Transaction = mongoose.model("Transaction", transactionSchema);
// --------------------
// Routes
// --------------------
// Add transaction
app.post("/add", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = Object.assign(Object.assign({}, req.body), { amount: Number(req.body.amount) });
        const transaction = new Transaction(data);
        yield transaction.save();
        console.log("request call", data);
        res.json({ message: "Transaction saved successfully", request: req.body });
    }
    catch (err) {
        res.status(500).json({ error: err });
    }
}));
app.post("/edit", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const updatedTransaction = yield Transaction.findByIdAndUpdate(req.body._id, {
            amount: Number(req.body.amount),
            description: req.body.description,
            type: req.body.type,
            category: req.body.category,
        }, { new: false });
        res.json({
            message: "Transaction updated successfully",
            data: updatedTransaction,
        });
    }
    catch (err) {
        res.status(500).json({ error: err });
    }
}));
// Get all transactions
app.get("/all", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const data = yield Transaction.find().sort({ createdAt: -1 });
        res.json(data);
        console.log("Get all data called");
    }
    catch (err) {
        res.status(500).json({ error: err });
    }
}));
// Delete all transactions
app.post("/clear", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield Transaction.deleteMany({});
        res.json({ message: "All transactions cleared" });
    }
    catch (err) {
        res.status(500).json({ error: err });
    }
}));
// Delete single transaction
app.post("/delete/:id", (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield Transaction.findByIdAndDelete(req.params.id);
        res.json({ message: "Transaction deleted" });
    }
    catch (err) {
        res.status(500).json({ error: err });
    }
}));
// --------------------
// Start server
// --------------------
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
