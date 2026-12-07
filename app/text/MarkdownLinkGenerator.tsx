'use client';

import { ChangeEvent, useEffect, useState } from 'react';
import { isYouTubeHost, parseYouTubeInput } from '../lib/youtube';

type Variant = 'youtube' | 'music' | 'shorts';

interface MarkdownLinkGeneratorProps {
    variant: Variant;
}

interface VideoInput {
    videoId: string;
    time: string;
}

const VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;

const PAGE_COPY = {
    youtube: {
        title: 'YouTube 共有リンク Markdown 出力',
        description: <>入力文字と YouTube URL から Markdown 形式で短縮リンクを生成します<br />Generate a short Markdown link from text and a YouTube URL.</>,
        textPlaceholder: 'リンク文字列を入力 / Enter link text',
        urlPlaceholder: 'YouTube URLを入力 / Enter YouTube URL',
        defaultText: 'リンク',
        invalidMessage: '無効なURL / Invalid URL',
        outputUrl: (videoId: string, time: string) => `https://youtu.be/${videoId}${time ? `?t=${encodeURIComponent(time)}` : ''}`,
        timeOption: true,
    },
    music: {
        title: 'YouTube Music Markdown リンク生成',
        description: <>YouTube MusicのURLまたは動画IDからMarkdown形式のリンクを生成します。</>,
        textPlaceholder: 'リンク文字列を入力 / Enter link text',
        urlPlaceholder: 'YouTube Music URLまたは動画ID',
        defaultText: '楽曲',
        invalidMessage: '無効なYouTube Music URLまたは動画ID',
        outputUrl: (videoId: string, time: string) => `https://music.youtube.com/watch?v=${videoId}${time ? `&t=${encodeURIComponent(time)}` : ''}`,
        timeOption: true,
    },
    shorts: {
        title: 'YouTube Shorts Markdown リンク生成',
        description: <>YouTube ShortsのURLまたは動画IDからMarkdown形式のリンクを生成します。</>,
        textPlaceholder: 'リンク文字列を入力 / Enter link text',
        urlPlaceholder: 'YouTube Shorts URLまたは動画ID',
        defaultText: 'ショート動画',
        invalidMessage: '無効なYouTube Shorts URLまたは動画ID',
        outputUrl: (videoId: string, time: string) => `https://www.youtube.com/shorts/${videoId}${time ? `?t=${encodeURIComponent(time)}` : ''}`,
        timeOption: false,
    },
} satisfies Record<Variant, {
    title: string;
    description: React.ReactNode;
    textPlaceholder: string;
    urlPlaceholder: string;
    defaultText: string;
    invalidMessage: string;
    outputUrl: (videoId: string, time: string) => string;
    timeOption: boolean;
}>;

function normalizeTime(value: string): string {
    return value.trim().replace(/^t=/i, '').trim();
}

function getVariantVideo(input: string, variant: Variant): VideoInput | null {
    const trimmed = input.trim();
    if (variant !== 'youtube' && VIDEO_ID_PATTERN.test(trimmed)) {
        return { videoId: trimmed, time: '' };
    }

    if (variant === 'youtube') {
        const parsed = parseYouTubeInput(trimmed);
        return parsed?.videoId ? { videoId: parsed.videoId, time: parsed.time } : null;
    }

    try {
        const url = new URL(trimmed);
        const hostname = url.hostname.toLowerCase();
        const isShortLink = hostname === 'youtu.be' || hostname.endsWith('.youtu.be');
        if (!isShortLink && !isYouTubeHost(hostname)) return null;

        let videoId = '';
        if (isShortLink) {
            videoId = url.pathname.split('/').filter(Boolean)[0] || '';
        } else if (variant === 'music') {
            if (url.pathname === '/watch') {
                videoId = url.searchParams.get('v') || '';
            } else if (url.pathname.startsWith('/embed/') || url.pathname.startsWith('/live/')) {
                videoId = url.pathname.split('/').filter(Boolean)[1] || '';
            }
        } else if (url.pathname.startsWith('/shorts/')) {
            videoId = url.pathname.split('/').filter(Boolean)[1] || '';
        } else if (url.pathname === '/watch') {
            videoId = url.searchParams.get('v') || '';
        }

        if (!VIDEO_ID_PATTERN.test(videoId)) return null;
        const time = url.searchParams.get('t') || url.searchParams.get('time') || url.searchParams.get('start') || '';
        return { videoId, time };
    } catch {
        return null;
    }
}

export default function MarkdownLinkGenerator({ variant }: MarkdownLinkGeneratorProps) {
    const copy = PAGE_COPY[variant];
    const [linkText, setLinkText] = useState('');
    const [inputUrl, setInputUrl] = useState('');
    const [timeInput, setTimeInput] = useState('');
    const [outputMarkdown, setOutputMarkdown] = useState('');
    const [timeOption, setTimeOption] = useState(true);
    const [error, setError] = useState('');
    const [copyButtonText, setCopyButtonText] = useState('コピー / Copy');

    const createMarkdown = (text: string, input: string, manualTime: string, keepTime: boolean) => {
        const video = getVariantVideo(input, variant);
        if (!video) return null;

        const time = normalizeTime(manualTime) || (keepTime ? normalizeTime(video.time) : '');
        return `[${text.trim() || copy.defaultText}](${copy.outputUrl(video.videoId, time)})`;
    };

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const queryText = params.get('text');
        const queryVideoId = params.get('v');
        if (queryText !== null) setLinkText(queryText);

        if (!queryVideoId || !VIDEO_ID_PATTERN.test(queryVideoId)) return;
        const queryTime = params.get('t') || params.get('time') || params.get('start') || '';
        const initialInput = variant === 'youtube' ? `https://youtu.be/${queryVideoId}` : queryVideoId;
        setInputUrl(initialInput);
        if (queryTime) setTimeInput(queryTime);

        const markdown = createMarkdown(queryText || '', initialInput, queryTime, true);
        if (markdown) setOutputMarkdown(markdown);
    }, [variant]);

    const handleConvert = () => {
        setError('');
        setCopyButtonText('コピー / Copy');
        const markdown = createMarkdown(linkText, inputUrl, timeInput, timeOption);
        if (!markdown) {
            setOutputMarkdown('');
            setError(copy.invalidMessage);
            return;
        }
        setOutputMarkdown(markdown);
    };

    const handleCopy = async () => {
        if (!outputMarkdown) return;
        try {
            await navigator.clipboard.writeText(outputMarkdown);
            setCopyButtonText('コピー完了! / Copied!');
            window.setTimeout(() => setCopyButtonText('コピー / Copy'), 2000);
        } catch {
            setError('コピーに失敗しました / Copy failed');
        }
    };

    return (
        <div className="glass-card">
            <h1>{copy.title}</h1>
            <p>{copy.description}</p>

            <div className="input-group">
                <input
                    type="text"
                    value={linkText}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => setLinkText(event.target.value)}
                    placeholder={copy.textPlaceholder}
                />
            </div>
            <div className="input-group">
                <input
                    type="text"
                    value={inputUrl}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => setInputUrl(event.target.value)}
                    placeholder={copy.urlPlaceholder}
                />
            </div>
            <div className="input-group">
                <input
                    type="text"
                    value={timeInput}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => setTimeInput(event.target.value)}
                    placeholder="再生開始時間 (例: 30 / t=30)"
                />
            </div>

            {copy.timeOption && (
                <div className="input-group flex items-center gap-3">
                    <input
                        type="checkbox"
                        id={`${variant}-time-option`}
                        className="auto-width"
                        checked={timeOption}
                        onChange={(event: ChangeEvent<HTMLInputElement>) => setTimeOption(event.target.checked)}
                    />
                    <label htmlFor={`${variant}-time-option`} className="mb-0">
                        時間パラメータ保持 / Keep time parameter
                    </label>
                </div>
            )}

            <div className="flex flex-col gap-3">
                <button className="btn btn-primary" type="button" onClick={handleConvert}>
                    Markdownに変換 / Convert
                </button>
                <button className="btn btn-secondary" type="button" onClick={handleCopy}>
                    {copyButtonText}
                </button>
            </div>

            <div className="mt-4">
                <textarea
                    rows={3}
                    readOnly
                    value={outputMarkdown}
                    placeholder="Markdown形式で表示 / Markdown output"
                />
            </div>
            <div className="error-msg" role="alert">{error}</div>
        </div>
    );
}
