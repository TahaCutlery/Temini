import mongoose, { Schema } from "mongoose";

const messageSchema = new Schema({
    role: {
        type: String,
        enum: ["user", "AI"],
        required: true
    },
    content: {
        type: String,
        default: ""
    },
    imageUrl: {
        type: String,
        required: false
    },
    modelName: {
        type: String,
        required: false
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
})

const chatSchema = new Schema({
    user_id: { 
        type: Schema.Types.ObjectId, 
        ref: "User", required: true 
    },
    title: {
        type: String,
        required: true
    },
    messages: [messageSchema],
    timestamp: { 
        type: Date, 
        default: Date.now 
    },
});

const Chat = mongoose.models.Chat || mongoose.model("Chat", chatSchema);
export default Chat;