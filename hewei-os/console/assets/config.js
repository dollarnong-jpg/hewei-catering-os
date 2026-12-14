/* 云存储配置：Supabase 免费云数据库，数据永久在线，无需服务器。 */
window.SUPABASE_URL = 'https://gdnfvjdotvwpxbfbnuej.supabase.co'
window.SUPABASE_KEY = 'sb_publishable_Vg8LsUeKJkG55qbQWLVxnA_mNOU_RjD'
window.API_DEFAULT = ''

// 本地预览默认只使用隔离示例。线上沿用原来的云空间。
if (['localhost','127.0.0.1',''].includes(location.hostname) && !/[?&](api|demo|cloud)=/.test(location.search)) {
  const url=new URL(location.href)
  url.searchParams.set('demo','1')
  history.replaceState(null,'',url)
}
