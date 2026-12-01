import React from 'react';

export interface BookFlipState {
  /** 1 = RTL Next (Left leaf flips L -> R over right spine), -1 = RTL Prev (Right leaf flips R -> L over spine) */
  direction: 1 | -1;
  /** Anchor page number before turn (in spread mode, the odd right page e.g. 1, 3, 5) */
  fromAnchor: number;
  /** Target anchor page number after turn */
  toAnchor: number;
  /** Normalized flip progress from 0 (start) to 1 (settled) */
  progress: number;
  /** Whether spread mode (2-page) or single page (1-page) */
  isSpread: boolean;
}

interface MushafBookFlipStageProps {
  isSpreadMode: boolean;
  isNightMode?: boolean;
  rightPageNum: number;
  leftPageNum: number | null;
  flipState: BookFlipState | null;
  renderHalfPage: (
    pageNum: number,
    position: 'single' | 'right' | 'left'
  ) => React.ReactNode;
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const MushafBookFlipStage: React.FC<MushafBookFlipStageProps> = ({
  isSpreadMode,
  isNightMode = false,
  rightPageNum,
  leftPageNum,
  flipState,
  renderHalfPage,
}) => {
  // 1. Settled Idle State: Pure 2D crisp layout with zero 3D transform overhead
  if (!flipState) {
    const idleBg = isNightMode ? 'bg-[#16181D]' : 'bg-[#FAF6EB]';
    if (isSpreadMode && leftPageNum) {
      return (
        <div dir="ltr" className={`flex h-full w-full items-stretch ${idleBg}`}>
          {renderHalfPage(leftPageNum, 'left')}
          <div aria-hidden="true" className="mushaf-spine-divider" />
          {renderHalfPage(rightPageNum, 'right')}
        </div>
      );
    }

    return (
      <div dir="ltr" className={`flex h-full w-full items-stretch ${idleBg}`}>
        {renderHalfPage(rightPageNum, 'single')}
      </div>
    );
  }

  const p = clamp01(flipState.progress);
  const { direction, fromAnchor, toAnchor } = flipState;
  const liftArc = Math.sin(p * Math.PI); // 0 -> 1 -> 0 smoothly peaking at midpoint

  // 2. Two-Page Physical Arabic RTL Book Spread Flip (Tablet Landscape & Phone Landscape)
  if (flipState.isSpread) {
    const fromRight = fromAnchor;
    const fromLeft = Math.min(604, fromAnchor + 1);
    const toRight = toAnchor;
    const toLeft = Math.min(604, toAnchor + 1);

    // Authentic RTL Arabic Mushaf Physics:
    // - Turning Next (direction = 1): Left leaf (fromLeft -> toRight) lifts & flips L -> R across spine
    // - Turning Prev (direction = -1): Right leaf (fromRight -> toLeft) lifts & flips R -> L across spine
    const underLeftPage = direction === 1 ? toLeft : fromLeft;
    const underRightPage = direction === 1 ? fromRight : toRight;
    const leafFrontPage = direction === 1 ? fromLeft : fromRight;
    const leafBackPage = direction === 1 ? toRight : toLeft;

    const rotateDeg = direction === 1 ? p * 180 : -p * 180;
    const isFirstHalf = p < 0.5;
    // Slight scale pull at mid-swing prevents 3D perspective edge clipping while giving paper-arc lift
    const leafScale = 1 - 0.012 * liftArc;

    // Progressive shadows on stationary under-pages:
    // - Revealed side shadow starts rich near spine and clears as leaf lifts past 0.68
    // - Target landing side shadow deepens progressively as leaf closes from 0.34 -> 1.0
    const leftShadowOpacity =
      direction === 1
        ? clamp01((0.68 - p) / 0.68) * 0.24
        : clamp01((p - 0.34) / 0.66) * 0.26;
    const rightShadowOpacity =
      direction === 1
        ? clamp01((p - 0.34) / 0.66) * 0.26
        : clamp01((0.68 - p) / 0.68) * 0.24;

    // Paper curl lighting intensity along the turning leaf surface
    const frontCreaseOpacity = 0.06 + clamp01(p * 2) * 0.16;
    const backCreaseOpacity = 0.06 + clamp01((1 - p) * 2) * 0.16;
    const curlHighlightPos =
      direction === 1
        ? `${Math.round(18 + p * 64)}%`
        : `${Math.round(82 - p * 64)}%`;

    return (
      <div dir="ltr" className="mushaf-flip-stage">
        {/* Base Layer: Stationary Left + Spine + Stationary Right */}
        <div className="mushaf-flip-base">
          <div className="mushaf-flip-half mushaf-flip-half--left">
            {renderHalfPage(underLeftPage, 'left')}
            {leftShadowOpacity > 0.005 && (
              <div
                aria-hidden="true"
                className="mushaf-flip-under-shadow"
                style={{
                  opacity: leftShadowOpacity,
                  background:
                    'linear-gradient(to left, rgba(36, 22, 14, 0.58) 0%, rgba(36, 22, 14, 0.22) 38%, rgba(36, 22, 14, 0.04) 76%, rgba(36, 22, 14, 0) 100%)',
                }}
              />
            )}
          </div>

          <div
            aria-hidden="true"
            className="mushaf-spine-divider"
            style={{
              filter:
                liftArc > 0.05
                  ? `brightness(${(1 - liftArc * 0.08).toFixed(3)})`
                  : undefined,
            }}
          />

          <div className="mushaf-flip-half mushaf-flip-half--right">
            {renderHalfPage(underRightPage, 'right')}
            {rightShadowOpacity > 0.005 && (
              <div
                aria-hidden="true"
                className="mushaf-flip-under-shadow"
                style={{
                  opacity: rightShadowOpacity,
                  background:
                    'linear-gradient(to right, rgba(36, 22, 14, 0.58) 0%, rgba(36, 22, 14, 0.22) 38%, rgba(36, 22, 14, 0.04) 76%, rgba(36, 22, 14, 0) 100%)',
                }}
              />
            )}
          </div>
        </div>

        {/* Dynamic Center Spine Depth Accent During Turn */}
        {liftArc > 0.01 && (
          <div
            aria-hidden="true"
            className="mushaf-flip-spine-glow"
            style={{ opacity: 0.28 + liftArc * 0.42 }}
          />
        )}

        {/* 3D Hinged Turning Paper Leaf */}
        <div
          className={`mushaf-flip-leaf ${
            direction === 1
              ? 'mushaf-flip-leaf--from-left'
              : 'mushaf-flip-leaf--from-right'
          }`}
          style={{
            transform: `rotateY(${rotateDeg.toFixed(3)}deg) scale(${leafScale.toFixed(4)})`,
            boxShadow:
              liftArc > 0.01
                ? direction === 1
                  ? `${(-10 * liftArc).toFixed(1)}px ${(6 * liftArc).toFixed(1)}px ${(26 * liftArc).toFixed(1)}px rgba(36, 22, 14, ${(0.2 * liftArc).toFixed(3)})`
                  : `${(10 * liftArc).toFixed(1)}px ${(6 * liftArc).toFixed(1)}px ${(26 * liftArc).toFixed(1)}px rgba(36, 22, 14, ${(0.2 * liftArc).toFixed(3)})`
                : 'none',
          }}
        >
          {/* Front Face of Turning Leaf (0° -> 90°) */}
          <div
            className="mushaf-flip-face mushaf-flip-face--front"
            style={{ pointerEvents: 'none', opacity: isFirstHalf ? 1 : 0 }}
          >
            <div className="mushaf-flip-face-inner">
              {renderHalfPage(leafFrontPage, direction === 1 ? 'left' : 'right')}
            </div>

            {/* Paper Curl Specular Highlight + Spine Gutter Shadow */}
            <div
              aria-hidden="true"
              className="mushaf-flip-curl-sheen"
              style={{
                opacity: 0.45 + liftArc * 0.55,
                background:
                  direction === 1
                    ? `linear-gradient(to right, rgba(255, 253, 246, 0.24) 0%, rgba(255, 252, 242, 0.08) ${curlHighlightPos}, rgba(36, 22, 14, ${(frontCreaseOpacity * 0.35).toFixed(3)}) 84%, rgba(36, 22, 14, ${frontCreaseOpacity.toFixed(3)}) 100%)`
                    : `linear-gradient(to left, rgba(255, 253, 246, 0.24) 0%, rgba(255, 252, 242, 0.08) ${curlHighlightPos}, rgba(36, 22, 14, ${(frontCreaseOpacity * 0.35).toFixed(3)}) 84%, rgba(36, 22, 14, ${frontCreaseOpacity.toFixed(3)}) 100%)`,
              }}
            />
          </div>

          {/* Back Face of Turning Leaf (90° -> 180°) */}
          <div
            className="mushaf-flip-face mushaf-flip-face--back"
            style={{ pointerEvents: 'none', opacity: isFirstHalf ? 0 : 1 }}
          >
            <div className="mushaf-flip-face-inner">
              {renderHalfPage(leafBackPage, direction === 1 ? 'right' : 'left')}
            </div>

            {/* Paper Curl Specular Highlight + Spine Gutter Shadow on Reverse Side */}
            <div
              aria-hidden="true"
              className="mushaf-flip-curl-sheen"
              style={{
                opacity: 0.45 + liftArc * 0.55,
                background:
                  direction === 1
                    ? `linear-gradient(to right, rgba(36, 22, 14, ${backCreaseOpacity.toFixed(3)}) 0%, rgba(36, 22, 14, ${(backCreaseOpacity * 0.32).toFixed(3)}) 16%, rgba(255, 252, 242, 0.14) 55%, rgba(255, 253, 246, 0.24) 100%)`
                    : `linear-gradient(to left, rgba(36, 22, 14, ${backCreaseOpacity.toFixed(3)}) 0%, rgba(36, 22, 14, ${(backCreaseOpacity * 0.32).toFixed(3)}) 16%, rgba(255, 252, 242, 0.14) 55%, rgba(255, 253, 246, 0.24) 100%)`,
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // 3. Single-Page Portrait Book Turn (Hinged at Right Arabic Spine Edge)
  // Next (direction = 1): Top sheet (fromAnchor) lifts from left & swings 0 -> +108deg toward right spine, revealing toAnchor underneath
  // Prev (direction = -1): Top sheet (toAnchor) unfolds +108deg -> 0 from right spine onto fromAnchor
  const underSinglePage = direction === 1 ? toAnchor : fromAnchor;
  const turningSinglePage = direction === 1 ? fromAnchor : toAnchor;
  const swingProgress = direction === 1 ? p : 1 - p;
  const singleRotateDeg = swingProgress * 108;
  const singleFadeOpacity =
    swingProgress <= 0.72 ? 1 : clamp01((1 - swingProgress) / 0.28);
  const singleUnderShadow = clamp01((0.88 - swingProgress) / 0.88) * 0.24;

  return (
    <div dir="ltr" className="mushaf-flip-stage">
      {/* Stationary Page Underneath */}
      <div className="mushaf-flip-single-under">
        {renderHalfPage(underSinglePage, 'single')}
        {singleUnderShadow > 0.005 && (
          <div
            aria-hidden="true"
            className="mushaf-flip-under-shadow"
            style={{
              opacity: singleUnderShadow,
              background:
                'linear-gradient(to left, rgba(36, 22, 14, 0.5) 0%, rgba(36, 22, 14, 0.14) 45%, rgba(36, 22, 14, 0) 100%)',
            }}
          />
        )}
      </div>

      {/* Turning Page Sheet Hinged at Right Spine Edge */}
      <div
        className="mushaf-flip-single-sheet"
        style={{
          opacity: singleFadeOpacity,
          transform: `rotateY(${singleRotateDeg.toFixed(3)}deg) scale(${(1 - 0.015 * Math.sin(swingProgress * Math.PI)).toFixed(4)})`,
          boxShadow: `${(-18 * Math.sin(swingProgress * Math.PI)).toFixed(1)}px 6px 32px rgba(36, 22, 14, ${(0.22 * Math.sin(swingProgress * Math.PI)).toFixed(3)})`,
        }}
      >
        <div className="mushaf-flip-face-inner">
          {renderHalfPage(turningSinglePage, 'single')}
        </div>
        <div
          aria-hidden="true"
          className="mushaf-flip-curl-sheen"
          style={{
            opacity: 0.3 + Math.sin(swingProgress * Math.PI) * 0.6,
            background:
              'linear-gradient(to right, rgba(255, 253, 246, 0.22) 0%, rgba(255, 252, 242, 0.04) 45%, rgba(36, 22, 14, 0.18) 100%)',
          }}
        />
      </div>
    </div>
  );
};
