// The Yal logo (lib/brand.ts, assets/brand/yal-mark.svg): the mark, and the lockup with the name beside
// it. Brand colour, not the accent: the accent is the user's, the logo is not. Never mirrored.
import { APP_NAME, MARK_BOX, MARK_COLOR, MARK_PATHS } from '../lib/brand.ts'

const VIEW = MARK_BOX.join(' ')
const Shapes = () => MARK_PATHS.map(d => <path key={d} d={d} />)

/** The mark alone, `height` px high (width follows, 140:94). `color` only for a one-colour use. */
export function BrandMark({ height = 24, color = MARK_COLOR, className, style }) {
  return (
    <svg className={className} viewBox={VIEW} width={height * MARK_BOX[2] / MARK_BOX[3]} height={height}
      fill={color} aria-hidden="true" focusable="false" style={{ flex: 'none', ...style }}>
      <Shapes />
    </svg>
  )
}

/** The lockup at `size` px type: the mark, then the name, which follows the theme (index.css). */
export default function BrandLogo({ size = 34, as: Tag = 'span', className = '', style }) {
  return (
    <Tag className={('brand-lockup ' + className).trim()} style={{ fontSize: size, ...style }}>
      <svg className="brand-lockup-mark" viewBox={VIEW} aria-hidden="true" focusable="false"><Shapes /></svg>
      <span>{APP_NAME}</span>
    </Tag>
  )
}
