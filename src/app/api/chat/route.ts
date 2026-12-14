import { createGoogle } from "@ai-sdk/google";
import {
    convertToModelMessages,
    createUIMessageStream,
    createUIMessageStreamResponse,
    streamText,
    toUIMessageStream,
    type UIMessage,
} from "ai";
import { buildFallbackReply, getChatbotSystemPrompt } from "@/lib/chatbot-knowledge";

export const maxDuration = 30;

function extractLastUserText(messages: UIMessage[]): string {
    for (let i = messages.length - 1; i >= 0; i--) {
        const msg = messages[i];
        if (msg.role === "user") {
            const textParts = msg.parts
                .filter((p): p is { type: "text"; text: string } => p.type === "text")
                .map((p) => p.text)
                .join(" ")
                .trim();
            if (textParts) return textParts;
        }
    }
    return "";
}

function createTextUIMessageResponse(replyText: string): Response {
    const stream = createUIMessageStream({
        execute: ({ writer }) => {
            const textId = `fallback-${Date.now()}`;
            writer.write({ type: "start" });
            writer.write({ type: "text-start", id: textId });
            writer.write({ type: "text-delta", id: textId, delta: replyText });
            writer.write({ type: "text-end", id: textId });
            writer.write({ type: "finish" });
        },
    });

    return createUIMessageStreamResponse({ stream });
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const messages: UIMessage[] = Array.isArray(body?.messages) ? body.messages : [];

        if (messages.length === 0) {
            return createTextUIMessageResponse(buildFallbackReply(""));
        }

        // Trim very long conversation history to keep latency and token usage low
        const recentMessages = messages.slice(-14);
        const lastUserText = extractLastUserText(recentMessages);

        // Support either standard GOOGLE_GENERATIVE_AI_API_KEY or GEMINI_API_KEY
        const apiKey =
            process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim() ||
            process.env.GEMINI_API_KEY?.trim();

        if (!apiKey) {
            return createTextUIMessageResponse(buildFallbackReply(lastUserText));
        }

        const google = createGoogle({ apiKey });
        const modelId = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

        const result = streamText({
            model: google(modelId),
            system: getChatbotSystemPrompt(),
            messages: await convertToModelMessages(recentMessages),
            temperature: 0.4,
            maxOutputTokens: 700,
        });

        return createUIMessageStreamResponse({
            stream: toUIMessageStream({ stream: result.stream }),
        });
    } catch (error) {
        console.error("[/api/chat] Error:", error);
        return createTextUIMessageResponse(
            "I'm having a quick connection hiccup right now. You can browse our [Services](/services), [Book an Appointment](/book-appointment), or reach our team immediately on [WhatsApp (+60 11-1669 5249)](https://wa.me/601116695249)."
        );
    }
}
