// jsx-runtime.js for the dev server and the tests.
import { Fragment, jsxDEV as reactJsxDEV } from 'react/jsx-dev-runtime'
import { localise } from './localise.js'

export { Fragment }
export const jsxDEV = (type, props, ...rest) => reactJsxDEV(type, localise(type, props), ...rest)
