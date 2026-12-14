"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import {
    MessageCircle,
    X,
    Send,
    Sparkles,
    RotateCcw,
    ExternalLink,
    Square,
} from "lucide-react";

const QUICK_PROMPTS = [
    "Thailand & Cambodia visa fees",
    "MM2H & CM2H residency tiers",
    "DE Rantau digital nomad visa",
    "Study abroad & partner universities",
    "Malaysia Employment Pass",
    "Offices & WhatsApp contact",
];

function getMessageText(message: UIMessage): string {
    return message.parts
        .filter((part): part is { type: "text"; text: string } => part.type === "text")
        .map((part) => part.text)
        .join("");
}

/**
 * Safely renders inline **bold** and [label](url) links without raw HTML injection.
 * Allows only relative paths (/...) and https:// or mailto: links.
 */
function renderInlineTokens(text: string, onNavigate?: () => void): React.ReactNode[] {
    const tokenRegex = /(\*\*[^*]+\*\*|\[[^\]]+\]\((?:\/[^\s)]*|https:\/\/[^\s)]+|mailto:[^\s)]+)\))/g;
    const parts = text.split(tokenRegex);

    return parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
            return (
                <strong key={idx} className="font-semibold text-gray-900">
                    {part.slice(2, -2)}
                </strong>
            );
        }

        const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (linkMatch) {
            const [, label, href] = linkMatch;
            if (href.startsWith("/")) {
                return (
                    <Link
                        key={idx}
                        href={href}
                        onClick={onNavigate}
                        className="font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:text-primary-hover hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                    >
                        {label}
                    </Link>
                );
            }
            if (href.startsWith("https://") || href.startsWith("mailto:")) {
                return (
                    <a
                        key={idx}
                        href={href}
                        target={href.startsWith("https://") ? "_blank" : undefined}
                        rel={href.startsWith("https://") ? "noopener noreferrer" : undefined}
                        className="inline-flex items-center gap-0.5 font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:text-primary-hover hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
                    >
                        {label}
                        {href.startsWith("https://") && (
                            <ExternalLink size={11} className="inline shrink-0" aria-hidden="true" />
                        )}
                    </a>
                );
            }
        }

        return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
}

function FormattedMessage({
    text,
    isUser,
    onNavigate,
}: {
    text: string;
    isUser: boolean;
    onNavigate?: () => void;
}) {
    if (isUser) {
        return <p className="whitespace-pre-wrap break-words leading-relaxed">{text}</p>;
    }

    const lines = text.split("\n");
    const blocks: React.ReactNode[] = [];
    let listItems: string[] = [];

    const flushList = (keyPrefix: string) => {
        if (listItems.length === 0) return;
        blocks.push(
            <ul key={`${keyPrefix}-ul`} className="my-1.5 space-y-1 pl-4 list-disc marker:text-primary/70">
                {listItems.map((item, i) => (
                    <li key={i} className="leading-relaxed">
                        {renderInlineTokens(item, onNavigate)}
                    </li>
                ))}
            </ul>
        );
        listItems = [];
    };

    lines.forEach((rawLine, index) => {
        const line = rawLine.trim();
        if (!line) {
            flushList(`b-${index}`);
            return;
        }

        const bulletMatch = line.match(/^(?:[-*•]|\d+\.)\s+(.*)$/);
        if (bulletMatch) {
            listItems.push(bulletMatch[1]);
        } else {
            flushList(`p-${index}`);
            blocks.push(
                <p key={`p-${index}`} className="leading-relaxed [&:not(:first-child)]:mt-2">
                    {renderInlineTokens(line, onNavigate)}
                </p>
            );
        }
    });

    flushList("end");

    return <div className="break-words text-gray-700">{blocks}</div>;
}

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const dialogId = useId();
    const titleId = useId();
    const inputId = useId();

    const launcherRef = useRef<HTMLButtonElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const { messages, sendMessage, status, stop, setMessages, error, clearError } = useChat({
        transport: new DefaultChatTransport({ api: "/api/chat" }),
    });

    const isBusy = status === "submitted" || status === "streaming";

    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsOpen(false);
                launcherRef.current?.focus();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isBusy]);

    const handleSend = (textToSend?: string) => {
        const trimmed = (textToSend ?? input).trim();
        if (!trimmed || isBusy) return;
        if (error) clearError();
        sendMessage({ text: trimmed });
        if (!textToSend) setInput("");
    };

    const handleClose = () => {
        setIsOpen(false);
        launcherRef.current?.focus();
    };

    const handleReset = () => {
        if (isBusy) stop();
        if (error) clearError();
        setMessages([]);
        inputRef.current?.focus();
    };

    return (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
            {/* Non-modal chat dialog so visitors can keep browsing the page */}
            {isOpen && (
                <dialog
                    id={dialogId}
                    open
                    aria-labelledby={titleId}
                    className="static m-0 mb-3 flex h-[min(78vh,580px)] w-[min(calc(100vw-2.5rem),400px)] flex-col overflow-hidden rounded-2xl border border-gray-200/90 bg-white p-0 shadow-2xl"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between bg-gradient-to-r from-[#0256C6] to-[#0146A3] px-4 py-3.5 text-white">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
                                <Sparkles size={18} className="text-[#EEDC93]" aria-hidden="true" />
                            </div>
                            <div>
                                <h2 id={titleId} className="text-sm font-bold leading-tight text-white">
                                    NextPath Global Assistant
                                </h2>
                                <p className="text-xs text-blue-100">
                                    Visas · Residency · Study · Work
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1">
                            {messages.length > 0 && (
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    aria-label="Start a new chat"
                                    className="flex h-9 w-9 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                >
                                    <RotateCcw size={16} aria-hidden="true" />
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={handleClose}
                                aria-label="Close chat assistant"
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                            >
                                <X size={18} aria-hidden="true" />
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div
                        aria-live="polite"
                        className="flex-1 space-y-3 overflow-y-auto bg-gray-50/70 px-4 py-4 overscroll-contain"
                    >
                        {/* Welcome Bubble */}
                        <div className="flex justify-start">
                            <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-gray-200/80 bg-white px-3.5 py-2.5 text-sm text-gray-700 shadow-sm">
                                <p className="leading-relaxed">
                                    Hello! 👋 I&apos;m the <strong className="font-semibold text-gray-900">NextPath Global</strong> assistant. Ask me about any of our services — tourist visas, MM2H, CM2H, PVIP, DE Rantau, MTEP, Employment Pass, Study Abroad, or office locations.
                                </p>
                            </div>
                        </div>

                        {/* Quick-Start Chips (shown before first message) */}
                        {messages.length === 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                                {QUICK_PROMPTS.map((prompt) => (
                                    <button
                                        key={prompt}
                                        type="button"
                                        onClick={() => handleSend(prompt)}
                                        className="rounded-full border border-primary/25 bg-white px-3 py-1.5 text-left text-xs font-medium text-primary transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Conversation History */}
                        {messages.map((message) => {
                            const text = getMessageText(message);
                            if (!text) return null;
                            const isUser = message.role === "user";

                            return (
                                <div
                                    key={message.id}
                                    className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                                >
                                    <div
                                        className={
                                            isUser
                                                ? "max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-3.5 py-2.5 text-sm text-white shadow-sm"
                                                : "max-w-[88%] rounded-2xl rounded-tl-sm border border-gray-200/80 bg-white px-3.5 py-2.5 text-sm shadow-sm"
                                        }
                                    >
                                        <FormattedMessage
                                            text={text}
                                            isUser={isUser}
                                            onNavigate={() => setIsOpen(false)}
                                        />
                                    </div>
                                </div>
                            );
                        })}

                        {/* Typing indicator while waiting for first streamed token */}
                        {status === "submitted" && (
                            <div className="flex justify-start" role="status" aria-label="Assistant is typing">
                                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-gray-200/80 bg-white px-4 py-3 shadow-sm">
                                    <span className="h-2 w-2 animate-bounce rounded-full bg-primary/60 [animation-delay:-0.3s]" />
                                    <span className="h-2 w-2 animate-bounce rounded-full bg-primary/60 [animation-delay:-0.15s]" />
                                    <span className="h-2 w-2 animate-bounce rounded-full bg-primary/60" />
                                </div>
                            </div>
                        )}

                        {/* Error Notice */}
                        {error && (
                            <div
                                role="alert"
                                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
                            >
                                Something went wrong. Please try again or{" "}
                                <a
                                    href="https://wa.me/601116695249"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold underline"
                                >
                                    chat with us on WhatsApp
                                </a>
                                .
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Form */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSend();
                        }}
                        className="border-t border-gray-200 bg-white px-3 py-2.5"
                    >
                        <div className="flex items-center gap-2">
                            <label htmlFor={inputId} className="sr-only">
                                Ask about NextPath Global services
                            </label>
                            <input
                                ref={inputRef}
                                id={inputId}
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask about visas, MM2H, study abroad..."
                                disabled={isBusy}
                                className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/25 disabled:opacity-60"
                            />
                            {isBusy ? (
                                <button
                                    type="button"
                                    onClick={() => stop()}
                                    aria-label="Stop generating response"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-800 text-white transition-colors hover:bg-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
                                >
                                    <Square size={14} aria-hidden="true" />
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={!input.trim()}
                                    aria-label="Send message"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                >
                                    <Send size={16} aria-hidden="true" />
                                </button>
                            )}
                        </div>
                        <div className="mt-2 flex items-center justify-between px-1 text-[11px] text-gray-500">
                            <span>AI Assistant · Info is for guidance</span>
                            <a
                                href="https://wa.me/601116695249"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-green-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 rounded-sm"
                            >
                                Talk to a human on WhatsApp →
                            </a>
                        </div>
                    </form>
                </dialog>
            )}

            {/* Floating Launcher Button */}
            <button
                ref={launcherRef}
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-expanded={isOpen}
                aria-controls={dialogId}
                aria-label={isOpen ? "Close NextPath Global chat assistant" : "Open NextPath Global chat assistant"}
                className="group flex h-14 items-center gap-2.5 rounded-full bg-gradient-to-r from-[#0256C6] to-[#0146A3] px-4 text-white shadow-lg shadow-primary/30 ring-2 ring-white transition-all hover:scale-[1.03] hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
                {isOpen ? (
                    <X size={22} aria-hidden="true" />
                ) : (
                    <>
                        <MessageCircle size={22} aria-hidden="true" />
                        <span className="hidden pr-1 text-sm font-semibold sm:inline">
                            Ask NextPath AI
                        </span>
                    </>
                )}
            </button>
        </div>
    );
}
