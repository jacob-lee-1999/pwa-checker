import { transformSync } from '@babel/core'
import legacy from '@vitejs/plugin-legacy'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// 업데이트가 끊긴 기기에서도 판정 결과가 떠야 하므로 iOS 9, Android 4.4 까지 지원한다
const LEGACY_TARGETS = ['defaults', 'iOS >= 9', 'Safari >= 9', 'Android >= 4.4', 'Chrome >= 49']

// plugin-legacy 8.2 는 polyfill 번들을 ES2015 대상으로 빌드해 화살표 함수가 남는다. 그 번들만 ES5 로 다시 변환한다
// shortcut: plugin-legacy 가 polyfill 번들을 ES5 로 내보내도록 고쳐지면 이 플러그인을 지운다
const legacyPolyfillsToEs5 = (): Plugin => ({
  name: 'legacy-polyfills-to-es5',
  apply: 'build',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk' || !chunk.fileName.includes('polyfills-legacy')) continue
        const out = transformSync(chunk.code, {
          configFile: false,
          babelrc: false,
          compact: true,
          sourceType: 'script',
          presets: [['@babel/preset-env', { targets: LEGACY_TARGETS }]],
        })
        if (!out?.code) throw new Error(`ES5 변환 실패: ${chunk.fileName}`)
        chunk.code = out.code
      }
    },
  },
})

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages 는 /pwa-checker/ 아래에서 서빙되므로 상대 경로로 빌드한다
  base: './',
  // 기본 oxc 미니파이어는 legacy 번들에도 템플릿 리터럴을 만든다. terser 는 ES5 를 유지한다
  build: { minify: 'terser' },
  plugins: [react(), legacy({ targets: LEGACY_TARGETS }), legacyPolyfillsToEs5()],
})
