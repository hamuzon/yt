import MarkdownLinkGenerator from '../MarkdownLinkGenerator';

export const metadata = {
    title: 'YouTube Shorts Markdown リンク生成',
    description: 'YouTube ShortsのURLまたは動画IDからMarkdown形式の共有リンクを生成します。',
};

export default function ShortsTextPage() {
    return <MarkdownLinkGenerator variant="shorts" />;
}
