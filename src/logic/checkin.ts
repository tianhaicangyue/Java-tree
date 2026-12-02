/** 格式化为本地时区的 YYYY-MM-DD。 */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** 返回截至指定日期的最近 N 天，按时间升序。 */
export function recentLocalDates(count: number, today = new Date()): string[] {
  if (count <= 0) return []

  return Array.from({ length: count }, (_, index) => {
    const offset = count - index - 1
    return formatLocalDate(
      new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset),
    )
  })
}
