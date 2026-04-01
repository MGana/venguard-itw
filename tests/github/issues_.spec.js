const { test, expect } = require('../../fixtures/fixtures.js')
const hlpGitHub = require('../../helpers/github/helpers.js')
const hlpPW = require('../../helpers/pw/helpers.js')

test('after creating an issue via UI, it should be visible in the UI', async ({ request, page, ids }) => {
  // Generate unique issue title/body
  const suffix = await hlpPW.getRandomLetters(6)
  const title = `UI Issue ${suffix}`
  const body = `UI Body ${suffix}`

  // Navigate to GitHub repo issues page
  await page.goto(`https://github.com/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/issues`)

  // Click "New issue" and fill the form
  await page.getByRole('link', { name: 'New issue' }).click()
  await page.getByLabel('Title').fill(title)
  await page.getByRole('textbox', { name: 'Markdown value' }).fill(body)

  // Create new issue and wait for network response
  await Promise.all([
    page.waitForResponse(response => response.url().includes('/issues') && response.status() === 404 ),
    page.getByTestId('create-issue-button').click()
  ])

  // Get issue number from URL
  const issueNumber = parseInt(page.url().split('/').pop())
  ids.set({ issue_number: issueNumber })

  // Assert via API
  const issue = await hlpGitHub._getIssueData(request, issueNumber)
  expect(issue.title).toBe(title)
  expect(issue.body).toBe(body)
  expect(issue.state).toBe('open')
})

test('after creating an issue via API, edit it and assert via API', async ({ request, page, ids }) => {
  // Create issue via API
  const issue = await hlpGitHub._getIssueCreated(request)
  ids.set({ issue_number: issue.number })

  // Edit the issue
  const newTitle = `Updated ${issue.title}`
  const newBody = `${issue.body} — edited`
  const updatedIssue = await hlpGitHub._updateIssue(request, issue.number, { title: newTitle, body: newBody })

  // Assert API response
  expect(updatedIssue.title).toBe(newTitle)
  expect(updatedIssue.body).toBe(newBody)
})

test('after creating an issue via API, close it and assert via API', async ({ request, page, ids }) => {
  // Create issue via API
  const issue = await hlpGitHub._getIssueCreated(request)
  ids.set({ issue_number: issue.number })

  // Close the issue
  const closedIssue = await hlpGitHub._closeIssue(request, issue.number)

  // Assert API state
  expect(closedIssue.state).toBe('closed')
})