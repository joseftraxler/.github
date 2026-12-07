import * as github from '@semantic-release/github';

// @semantic-release/github marks a release as the latest only on the first release branch of the configuration
// and a release of every other release branch as a pre-release, so a package without the main branch
// (e.g. v1.x and v2.x) released its default branch as a pre-release; the release branch that is the default branch
// of the repository is the main one here instead, so only its releases are marked as the latest
const defaultBranch = process.env.DEFAULT_BRANCH;

const withMainBranch = (step) => (pluginConfig, context) => step(pluginConfig, {
    ...context,
    branch: defaultBranch && context.branch?.type === 'release'
        ? {...context.branch, main: context.branch.name === defaultBranch}
        : context.branch,
});

export const verifyConditions = withMainBranch(github.verifyConditions);
export const publish = withMainBranch(github.publish);
export const addChannel = withMainBranch(github.addChannel);
export const success = withMainBranch(github.success);
export const fail = withMainBranch(github.fail);
