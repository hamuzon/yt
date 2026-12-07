import MarkdownLinkGenerator from './MarkdownLinkGenerator';

export const metadata = {
    title: 'YouTube 共有リンク Markdown 出力',
    description: 'YouTubeのURLからMarkdown形式の共有リンクを生成します。',
};

export default function TextPage() {
    return <MarkdownLinkGenerator variant="youtube" />;
}
