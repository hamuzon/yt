import MarkdownLinkGenerator from '../MarkdownLinkGenerator';

export const metadata = {
    title: 'YouTube Music Markdown リンク生成',
    description: 'YouTube MusicのURLまたは動画IDからMarkdown形式の共有リンクを生成します。',
};

export default function MusicTextPage() {
    return <MarkdownLinkGenerator variant="music" />;
}
