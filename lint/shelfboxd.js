const SKIPS_LINT = /^[\s*]*(?:ox|es)lint-disable/
const START_OF_FILE = { line: 1, column: 0 }

const noLintSkips = {
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (!SKIPS_LINT.test(comment.value)) continue
          context.report({
            loc: { start: START_OF_FILE, end: START_OF_FILE },
            message: `Line ${comment.loc.start.line} skips a lint rule with a comment. Remove the comment and change the code so that the rule passes.`,
          })
        }
      },
    }
  },
}

const noComments = {
  meta: {
    schema: [
      {
        type: 'object',
        properties: { pendingCleanup: { type: 'boolean' } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const pendingCleanup = context.options[0]?.pendingCleanup ?? false
    return {
      Program() {
        const comments = context.sourceCode.getAllComments()
        if (!pendingCleanup) {
          for (const { loc } of comments) {
            context.report({
              loc,
              message:
                'The code has no comments. Move what this one knows to a name, a type, a test or `docs/`, and delete it.',
            })
          }
        } else if (comments.length === 0) {
          context.report({
            loc: { start: START_OF_FILE, end: START_OF_FILE },
            message:
              'This file has no comments left. Remove it from the `pendingCleanup` list in `.oxlintrc.json`, so that they cannot come back.',
          })
        }
      },
    }
  },
}

export default {
  meta: { name: 'shelfboxd' },
  rules: { 'no-lint-skips': noLintSkips, 'no-comments': noComments },
}
