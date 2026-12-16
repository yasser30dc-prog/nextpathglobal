"use client";

import React, { useEffect, useRef, useState } from "react";
import { Globe, ChevronDown, Check } from "lucide-react";

export type LanguageCode = "en" | "bn" | "zh-CN" | "ar";

interface LanguageOption {
    code: LanguageCode;
    shortLabel: string;
    nativeLabel: string;
    englishName: string;
    flag: string;
    dir: "ltr" | "rtl";
}

const LANGUAGES: LanguageOption[] = [
    { code: "en", shortLabel: "EN", nativeLabel: "English", englishName: "English", flag: "🇬🇧", dir: "ltr" },
    { code: "bn", shortLabel: "বাংলা", nativeLabel: "বাংলা", englishName: "Bengali", flag: "🇧🇩", dir: "ltr" },
    { code: "zh-CN", shortLabel: "中文", nativeLabel: "中文 (简体)", englishName: "Chinese", flag: "🇨🇳", dir: "ltr" },
    { code: "ar", shortLabel: "العربية", nativeLabel: "العربية", englishName: "Arabic", flag: "🇸🇦", dir: "rtl" },
];

declare global {
    interface Window {
        googleTranslateElementInit?: () => void;
        google?: {
            translate?: {
                TranslateElement?: new (
                    options: {
                        pageLanguage: string;
                        includedLanguages: string;
                        autoDisplay: boolean;
                    },
                    elementId: string
                ) => unknown;
            };
        };
    }
}

const STORAGE_KEY = "npg_site_language";
const SCRIPT_ID = "google-translate-script";
const ELEMENT_ID = "google_translate_element";

function isValidLanguage(value: string | null | undefined): value is LanguageCode {
    return value === "en" || value === "bn" || value === "zh-CN" || value === "ar";
}

function getCookieLanguage(): LanguageCode | null {
    if (typeof document === "undefined") return null;
    const match = document.cookie.match(/(?:^|;\s*)googtrans=\/[^/]+\/([^;]+)/);
    const code = match?.[1] ? decodeURIComponent(match[1]) : null;
    return isValidLanguage(code) ? code : null;
}

function setGoogTransCookie(lang: LanguageCode) {
    if (typeof document === "undefined") return;
    const hostname = window.location.hostname;
    const parts = hostname.split(".");
    const rootDomain = parts.length >= 2 ? `.${parts.slice(-2).join(".")}` : "";

    if (lang === "en") {
        document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${hostname}`;
        if (rootDomain) {
            document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${rootDomain}`;
        }
        return;
    }

    const value = `/en/${lang}`;
    document.cookie = `googtrans=${value}; path=/`;
    if (rootDomain && hostname !== "localhost") {
        document.cookie = `googtrans=${value}; path=/; domain=${rootDomain}`;
    }
}

function ensureGoogleTranslateScript() {
    if (typeof window === "undefined" || typeof document === "undefined") return;

    window.googleTranslateElementInit = () => {
        const container = document.getElementById(ELEMENT_ID);
        if (!container || container.childElementCount > 0) return;
        const TranslateElement = window.google?.translate?.TranslateElement;
        if (TranslateElement) {
            new TranslateElement(
                {
                    pageLanguage: "en",
                    includedLanguages: "en,bn,zh-CN,ar",
                    autoDisplay: false,
                },
                ELEMENT_ID
            );
        }
    };

    if (!document.getElementById(SCRIPT_ID)) {
        const script = document.createElement("script");
        script.id = SCRIPT_ID;
        script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
        script.async = true;
        document.body.appendChild(script);
    } else if (window.google?.translate?.TranslateElement) {
        window.googleTranslateElementInit();
    }
}

function triggerGoogleTranslateCombo(lang: LanguageCode, attempt = 0) {
    const combo = document.querySelector<HTMLSelectElement>("select.goog-te-combo");
    if (combo) {
        combo.value = lang;
        combo.dispatchEvent(new Event("change", { bubbles: true }));
        return;
    }

    if (attempt < 25) {
        window.setTimeout(() => triggerGoogleTranslateCombo(lang, attempt + 1), 150);
    } else {
        window.location.reload();
    }
}

/**
 * Mount once globally to host the hidden Google Translate element and restore
 * any previously chosen language on initial page load.
 */
export function GoogleTranslateHost() {
    useEffect(() => {
        const cookieLang = getCookieLanguage();
        const storedLang = window.localStorage.getItem(STORAGE_KEY);
        const activeLang: LanguageCode =
            cookieLang ?? (isValidLanguage(storedLang) ? storedLang : "en");

        const option = LANGUAGES.find((l) => l.code === activeLang) ?? LANGUAGES[0];
        document.documentElement.dir = option.dir;
        document.documentElement.lang = activeLang;

        if (activeLang !== "en") {
            setGoogTransCookie(activeLang);
            ensureGoogleTranslateScript();
        }
    }, []);

    return <div id={ELEMENT_ID} className="hidden" aria-hidden="true" />;
}

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
    const [isOpen, setIsOpen] = useState(false);
    const [currentLang, setCurrentLang] = useState<LanguageCode>("en");
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const syncFromStorage = () => {
            const cookieLang = getCookieLanguage();
            const stored = window.localStorage.getItem(STORAGE_KEY);
            const detected: LanguageCode =
                cookieLang ?? (isValidLanguage(stored) ? stored : "en");
            setCurrentLang(detected);
        };

        syncFromStorage();

        const handleLangChange = (e: Event) => {
            const detail = (e as CustomEvent<LanguageCode>).detail;
            if (isValidLanguage(detail)) {
                setCurrentLang(detail);
            }
        };

        window.addEventListener("npg-language-change", handleLangChange);
        return () => window.removeEventListener("npg-language-change", handleLangChange);
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsOpen(false);
        };
        document.addEventListener("mousedown", handleClickOutside);
        window.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const activeOption = LANGUAGES.find((l) => l.code === currentLang) ?? LANGUAGES[0];

    const handleSelect = (option: LanguageOption) => {
        setIsOpen(false);
        if (option.code === currentLang) return;

        setCurrentLang(option.code);
        window.localStorage.setItem(STORAGE_KEY, option.code);
        window.dispatchEvent(new CustomEvent<LanguageCode>("npg-language-change", { detail: option.code }));

        document.documentElement.dir = option.dir;
        document.documentElement.lang = option.code;

        if (option.code === "en") {
            setGoogTransCookie("en");
            window.location.reload();
            return;
        }

        setGoogTransCookie(option.code);
        ensureGoogleTranslateScript();
        triggerGoogleTranslateCombo(option.code);
    };

    return (
        <div ref={containerRef} className="relative notranslate" translate="no">
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-label={`Change website language (current: ${activeOption.englishName})`}
                className={`inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white/90 text-gray-700 shadow-sm transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                    compact ? "px-2.5 py-1.5 text-xs font-semibold" : "px-3 py-1.5 text-xs font-semibold"
                }`}
            >
                <Globe size={15} className="text-primary shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">{activeOption.shortLabel}</span>
                <ChevronDown
                    size={13}
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                />
            </button>

            {isOpen && (
                <div
                    role="listbox"
                    aria-label="Select website language"
                    className="absolute end-0 mt-2 w-48 overflow-hidden rounded-xl border border-gray-100 bg-white py-1.5 shadow-xl z-[70]"
                >
                    <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                        Translate Website
                    </div>
                    {LANGUAGES.map((option) => {
                        const isSelected = option.code === currentLang;
                        return (
                            <button
                                key={option.code}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => handleSelect(option)}
                                className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors ${
                                    isSelected
                                        ? "bg-primary/10 font-semibold text-primary"
                                        : "text-gray-700 hover:bg-gray-50 hover:text-primary"
                                }`}
                            >
                                <span className="flex items-center gap-2.5">
                                    <span className="text-base leading-none" aria-hidden="true">
                                        {option.flag}
                                    </span>
                                    <span className="flex flex-col leading-tight">
                                        <span>{option.nativeLabel}</span>
                                        {option.code !== "en" && (
                                            <span className="text-[11px] font-normal text-gray-400">
                                                {option.englishName}
                                            </span>
                                        )}
                                    </span>
                                </span>
                                {isSelected && <Check size={15} className="text-primary shrink-0" aria-hidden="true" />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
