const { test, expect } = require('../../fixtures/fixtures.js')
const hlpGitHub = require('../../helpers/github/helpers.js')
const hlpPW = require('../../helpers/pw/helpers.js')

test('after creating a comment via UI, it should appear via API', async ({ request, page, ids }) => {
  // Create an issue via API
  const issue = await hlpGitHub._getIssueCreated(request)
  ids.set({ issue_number: issue.number })

  // Open issue in UI
  await page.goto(`https://github.com/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/issues/${issue.number}`)

  // Add comment in UI
  const commentText = `UI comment ${await hlpPW.getRandomLetters(6)}`
  page.getByRole('textbox', { name: 'Add a comment' }).fill(commentText),

  await Promise.all([
    page.waitForResponse(response => response.url().includes('/_graphql') && response.status() === 200),
    page.getByRole('button', { name: 'Comment', exact: true }).click()
  ])

  // Assert via API
  const comments = await hlpGitHub._getIssueComments(request, issue.number)
  expect(comments.some(comment => comment.body === commentText)).toBeTruthy()

  // Close the issue
  const closedIssue = await hlpGitHub._closeIssue(request, issue.number)
  
})

test('after creating a comment via API, edit it via UI and assert via API', async ({ request, page, ids }) => {
  // Create an issue and comment via API
  const issue = await hlpGitHub._getIssueCreated(request)
  const comment = await hlpGitHub._addIssueComment(request, issue.number, `Original comment ${await hlpPW.getRandomLetters(5)}`)
  ids.set({ issue_number: issue.number })

  // Open issue in UI
  await page.goto(`https://github.com/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/issues/${issue.number}`)

  // Edit comment in UI 
  const updatedComment = `Edit ${comment.body}`
  page.getByTestId('comment-header-hamburger').first().click()
  page.getByRole('menuitem', { name: 'Edit' }).locator('div').click()
  page.getByRole('textbox', { name: 'Markdown value' }).fill(updatedComment)

  await Promise.all([
    page.waitForResponse(response => response.url().includes('/_graphql') && response.status() === 200),
    page.getByRole('button', { name: 'Update comment' }).click()
  ])

  // Assert via API
  const comments = await hlpGitHub._getIssueComments(request, issue.number)
  expect(comments.some(comment => comment.body === updatedComment)).toBeTruthy()

})

test('after creating a comment via API, delete it via UI and assert via API', async ({ request, page, ids }) => {
  // Create an issue and comment via API
  const issue = await hlpGitHub._getIssueCreated(request)
  const comment = await hlpGitHub._addIssueComment(request, issue.number, `Comment to delete ${await hlpPW.getRandomLetters(5)}`)
  ids.set({ issue_number: issue.number })

  // Open issue in UI
  await page.goto(`https://github.com/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/issues/${issue.number}`)

  page.getByTestId('comment-header-hamburger').first().click()
  page.getByRole('menuitem', { name: 'Delete' }).locator('div').click()

  // Delete comment via UI
  await Promise.all([
    page.waitForResponse(response => response.url().includes('/_graphql') && response.status() === 200),
    page.getByRole('button', { name: 'Delete', exact: true }).click()
  ])

  // Assert via API
  const comments = await hlpGitHub._getIssueComments(request, issue.number)
  expect(comments.some(comment => comment.id === comment.id)).toBeFalsy()
})