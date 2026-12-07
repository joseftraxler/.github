import createPreset from 'conventional-changelog-conventionalcommits';

const presetConfig = {
    types: [
        {type: 'feat', section: '✨ Features'},
        {type: 'fix', section: '🐛 Bug Fixes'},
        {type: 'perf', section: '⚡ Performance'},
        {type: 'docs', section: '♻️ Maintenance'},
        {type: 'style', section: '♻️ Maintenance'},
        {type: 'refactor', section: '♻️ Maintenance'},
        {type: 'test', section: '♻️ Maintenance'},
    ],
};

// the preset links every @word to a GitHub user and GitHub mentions the rest itself,
// so @word outside code spans is wrapped in backticks, e.g. a PHPDoc annotation @internal;
// a package with a version (@scope/pkg@1.2.3) is wrapped as a whole, e-mails and URLs are kept
const mention = /`[^`]*`|(?<!\/)\B@[a-z0-9](?:[\w-]|[./@](?=[\w-]))*/gi;

// the lines of fenced and indented code blocks in the footers are kept as they are
const escapeMentions = (text) => {
    if (typeof text !== 'string') {
        return text;
    }

    let fenced = false;

    return text.split('\n').map((line) => {
        if (/^\s*(?:```|~~~)/.test(line)) {
            fenced = !fenced;

            return line;
        }

        return fenced || /^(?: {4}|\t)/.test(line)
            ? line
            : line.replace(mention, (match) => match.startsWith('`') ? match : `\`${match}\``);
    }).join('\n');
};

// writerOpts replace the options of the preset, so its own transform has to be called here;
// it skips code spans, so the wrapped mentions are not linked
const {writer} = await createPreset(presetConfig);

const transform = (commit, context) => writer.transform(
    {
        ...commit,
        subject: escapeMentions(commit.subject),
        notes: commit.notes.map((note) => ({...note, text: escapeMentions(note.text)})),
    },
    context,
);

export default {
    // a branch without a pre-release suffix in its name (-rc, -alpha, -beta) is released as a full release
    branches: [
        {
            name: 'main',
            prerelease: false,
        },
        {
            name: 'v?.x',
            pattern: 'v[0-9]+\\.x',
            prerelease: false,
        },
        {
            name: 'v?.x-rc',
            prerelease: 'rc',
            channel: 'rc',
            pattern: 'v[0-9]+\\.x-rc',
        },
        {
            name: 'v?.x-alpha',
            pattern: 'v[0-9]+\\.x-alpha',
            channel: 'alpha',
            prerelease: 'alpha',
        },
        {
            name: 'v?.x-beta',
            pattern: 'v[0-9]+\\.x-beta',
            channel: 'beta',
            prerelease: 'beta',
        },
    ],
    plugins: [
        [
            '@semantic-release/commit-analyzer',
            {
                preset: 'conventionalcommits',
                releaseRules: [
                    {breaking: true, release: 'major'},
                    {type: 'feat', release: 'minor'},
                    {type: 'fix', release: 'patch'},
                    {type: 'perf', release: 'patch'},
                    {type: 'chore', release: false},
                    {type: 'docs', release: false},
                    {type: 'style', release: false},
                    {type: 'refactor', release: false},
                    {type: 'test', release: false},
                ],
            },
        ],
        [
            '@semantic-release/release-notes-generator',
            {
                preset: 'conventionalcommits',
                presetConfig,
                writerOpts: {transform},
            },
        ],
        '@semantic-release/changelog',
        // @semantic-release/github marking only the releases of the default branch as the latest
        './github-plugin.js',
    ],
};
