// Oxlint has no built-in no-restricted-syntax, so the syntax bans live here.
const noClasses = {
  create(context) {
    const report = (node) => context.report({ node, message: 'Use functions and object literals instead of classes.' });
    return { ClassDeclaration: report, ClassExpression: report };
  },
};

const noHeadingIdWrites = {
  create(context) {
    return {
      "AssignmentExpression[left.type='MemberExpression'][left.property.name='id']"(node) {
        context.report({ node, message: 'Only commitHeadingIdentities in heading-identity.ts writes element ids.' });
      },
    };
  },
};

export default {
  meta: { name: 'architecture' },
  rules: {
    'no-classes': noClasses,
    'no-heading-id-writes': noHeadingIdWrites,
  },
};
