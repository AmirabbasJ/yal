// What the compiler turns JSX into (vite.config.js jsxImportSource): React's own runtime, with the
// props of HTML elements passed through localise.js first.
import { Fragment, jsx as reactJsx, jsxs as reactJsxs } from 'react/jsx-runtime'
import { localise } from './localise.js'

export { Fragment }
export const jsx = (type, props, key) => reactJsx(type, localise(type, props), key)
export const jsxs = (type, props, key) => reactJsxs(type, localise(type, props), key)
