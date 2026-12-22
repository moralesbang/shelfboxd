const SKIPS_LINT = /^[\s*]*(?:ox|es)lint-disable/
const DRAWS_IN_3D = /^(?:three|@react-three)(?:\/|$)/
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
  create(context) {
    return {
      Program() {
        for (const { loc } of context.sourceCode.getAllComments()) {
          context.report({
            loc,
            message:
              'The code has no comments. Move what this one knows to a name, a type, a test or `docs/`, and delete it.',
          })
        }
      },
    }
  },
}

const no3dOutsideItsFolder = {
  create(context) {
    const reportIfItDrawsIn3d = ({ source }) => {
      if (!source || !DRAWS_IN_3D.test(source.value)) return
      context.report({
        node: source,
        message:
          'Only `src/components/3d` can use Three.js, because in any other folder TanStack devtools breaks the scene when a file changes. Move the 3D code to a folder there, such as `src/components/3d/case`.',
      })
    }
    return {
      ImportDeclaration: reportIfItDrawsIn3d,
      ImportExpression: reportIfItDrawsIn3d,
      ExportNamedDeclaration: reportIfItDrawsIn3d,
      ExportAllDeclaration: reportIfItDrawsIn3d,
    }
  },
}

export default {
  meta: { name: 'shelfboxd' },
  rules: {
    'no-lint-skips': noLintSkips,
    'no-comments': noComments,
    'no-3d-outside-its-folder': no3dOutsideItsFolder,
  },
}
