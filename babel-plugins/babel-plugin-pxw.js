/**
 * Permite escrever className="px-[16pxw] gap-[8pxh]": envolve o valor em normalize().
 * Textos sem pxw/pxh ficam como estão; valores calculados passam sempre pelo normalize.
 */
module.exports = ({ types: t }) => ({
  name: 'babel-plugin-pxw',
  visitor: {
    Program: {
      enter(path, state) {
        state.normalizeId = path.scope.generateUidIdentifier('normalize');
        state.used = false;
      },
      exit(path, state) {
        if (!state.used) return;
        path.unshiftContainer(
          'body',
          t.importDeclaration([t.importDefaultSpecifier(state.normalizeId)], t.stringLiteral('@/utils/normalize'))
        );
      },
    },
    JSXAttribute(path, state) {
      if (path.node.name.name !== 'className' || !state.filename || state.filename.includes('node_modules')) return;
      const { value } = path.node;
      const expression = t.isJSXExpressionContainer(value) ? value.expression : value;
      if (!expression || t.isJSXEmptyExpression(expression)) return;
      if (t.isStringLiteral(expression) && !/px[wh]\]/.test(expression.value)) return;
      if (t.isCallExpression(expression) && t.isIdentifier(expression.callee, { name: state.normalizeId.name })) return;
      path.node.value = t.jsxExpressionContainer(t.callExpression(t.cloneNode(state.normalizeId), [expression]));
      state.used = true;
    },
  },
});
