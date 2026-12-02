import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SettingsPage } from './SettingsPage'

describe('SettingsPage', () => {
  it('renders export, import, onboarding replay and guarded reset controls', () => {
    const html = renderToStaticMarkup(<SettingsPage />)

    expect(html).toContain('data-page="settings"')
    expect(html).toContain('进度备份')
    expect(html).toContain('导出学习进度')
    expect(html).toContain('导入学习进度')
    expect(html).toContain('type="file"')
    expect(html).toContain('重新播放引导')
    expect(html).toContain('重置全部进度')
    expect(html).not.toContain('确认重置')
  })
})
