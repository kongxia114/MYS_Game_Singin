#!/usr/bin/env node
/**
 * 清理 GitHub Actions 旧运行记录。
 *
 * 在 Actions 里手动运行 `Cleanup Old Workflow Runs` 即可，不需要本地 Token。
 *
 * 环境变量：
 *   GITHUB_TOKEN        GitHub Token（Actions 里用 secrets.GITHUB_TOKEN）
 *   GITHUB_REPOSITORY   owner/repo
 *   TARGET_WORKFLOW     all / run.yml / release.yml / cleanup-runs.yml
 *   DELETE_PAGES        删除最旧的多少页（每页 100 条）
 *   DRY_RUN             true 只预览，false 才真正删除
 *   ALLOW_ALL           true 才允许把已完成记录全部删光
 */
const token = process.env.GITHUB_TOKEN
const repo = process.env.GITHUB_REPOSITORY
const target = process.env.TARGET_WORKFLOW || 'all'
const deletePages = Number(process.env.DELETE_PAGES || 0)
const dryRun = String(process.env.DRY_RUN ?? 'true').toLowerCase() !== 'false'
const allowAll = String(process.env.ALLOW_ALL || 'false').toLowerCase() === 'true'

if (!token || !repo) {
  console.error('缺少 GITHUB_TOKEN 或 GITHUB_REPOSITORY')
  process.exit(1)
}

const api = `https://api.github.com/repos/${repo}`
const headers = {
  Authorization: `Bearer ${token}`,
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'cleanup-runs'
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function scopePath() {
  if (target === 'all') return '/actions/runs'
  return `/actions/workflows/${encodeURIComponent(target)}/runs`
}

async function fetchJson(url) {
  const res = await fetch(url, { headers })
  if (!res.ok) {
    throw new Error(`GET ${url} -> ${res.status} ${(await res.text()).slice(0, 200)}`)
  }
  return res.json()
}

async function listCompletedRuns() {
  const runs = []
  let total = 0
  let page = 1
  const scope = scopePath()

  while (page <= 100) {
    const data = await fetchJson(`${api}${scope}?status=completed&per_page=100&page=${page}`)
    total = data.total_count
    runs.push(...data.workflow_runs)
    if (runs.length >= total || data.workflow_runs.length === 0) break
    page++
  }

  runs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  return { runs, total }
}

async function deleteRun(id) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(`${api}/actions/runs/${id}`, { method: 'DELETE', headers })
    if (res.status === 204 || res.status === 404) return res.status
    if (res.status === 403 || res.status === 429) {
      await sleep(5000 * (attempt + 1))
      continue
    }
    console.error(`DELETE ${id} -> ${res.status} ${(await res.text()).slice(0, 200)}`)
    return res.status
  }
  return 0
}

async function main() {
  console.log(`仓库: ${repo}`)
  console.log(`范围: ${target}`)
  console.log(`模式: ${dryRun ? '预览（不删除）' : '实际删除'}`)

  const { runs, total } = await listCompletedRuns()
  const totalPages = Math.ceil(total / 100)
  console.log(`已完成运行记录: ${total} 条，约 ${totalPages} 页`)

  if (!Number.isFinite(deletePages) || deletePages <= 0) {
    console.log('DELETE_PAGES 未设置或为 0：只统计，不删除。')
    if (runs.length) {
      console.log(`最新: ${runs[0].id} ${runs[0].created_at}`)
      console.log(`最旧: ${runs[runs.length - 1].id} ${runs[runs.length - 1].created_at}`)
    }
    return
  }

  if (deletePages >= totalPages && !allowAll) {
    console.error(`要删除 ${deletePages} 页 >= 总页数 ${totalPages}，会清空全部记录。`)
    console.error('如果确认要全部删除，请设置 ALLOW_ALL=true。')
    process.exitCode = 2
    return
  }

  const deleteCount = Math.min(deletePages * 100, total)
  const targets = runs.slice(total - deleteCount)
  const pageFrom = totalPages - deletePages + 1

  console.log(`将处理最旧的 ${targets.length} 条（第 ${Math.max(1, pageFrom)} ~ ${totalPages} 页）`)
  if (targets.length) {
    console.log(`最旧一条: ${targets[targets.length - 1].id} ${targets[targets.length - 1].created_at}`)
    console.log(`本条最新: ${targets[0].id} ${targets[0].created_at}`)
  }

  if (dryRun) {
    console.log('预览模式，未删除任何记录。把 DRY_RUN 设为 false 才会执行。')
    return
  }

  let deleted = 0
  let skipped = 0
  for (let i = 0; i < targets.length; i++) {
    const status = await deleteRun(targets[i].id)
    if (status === 204 || status === 404) deleted++
    else skipped++
    if ((i + 1) % 50 === 0 || i + 1 === targets.length) {
      console.log(`进度: ${i + 1}/${targets.length}，删除 ${deleted}，跳过 ${skipped}`)
    }
    await sleep(200)
  }

  console.log(`完成: 删除 ${deleted}，跳过 ${skipped}`)
}

main().catch((err) => {
  console.error('清理失败: ' + (err?.message || err))
  process.exitCode = 1
})
