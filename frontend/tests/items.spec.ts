import { expect, test } from "@playwright/test"
import { createUser } from "./utils/privateApi"
import {
  randomEmail,
  randomItemDescription,
  randomItemTitle,
  randomPassword,
} from "./utils/random"
import { logInUser } from "./utils/user"

test("Items page is accessible and shows correct title", async ({ page }) => {
  await page.goto("/items")
  await expect(page.getByRole("heading", { name: "条目" })).toBeVisible()
  await expect(page.getByText("创建和管理条目")).toBeVisible()
})

test("Workspace opens recent items and searches across pages", async ({
  page,
  request,
}) => {
  const keyword = `workspace-${Date.now()}`
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "工作台" })).toBeVisible()
  const token = await page.evaluate(() => localStorage.getItem("access_token"))
  const endpoint = `${process.env.VITE_API_URL}/api/v1/items/`

  for (let index = 1; index <= 11; index++) {
    const suffix = String(index).padStart(2, "0")
    const response = await request.post(endpoint, {
      headers: { Authorization: `Bearer ${token}` },
      data: { title: `${keyword}-${suffix}` },
    })
    expect(response.ok()).toBe(true)
  }

  await page.reload()
  await page.getByRole("link", { name: `${keyword}-11` }).click()
  await expect(
    page.getByRole("row").filter({ hasText: `${keyword}-11` }),
  ).toBeVisible()

  await page.getByRole("textbox", { name: "搜索标题或描述" }).fill(keyword)
  await page.getByRole("combobox", { name: "条目排序" }).selectOption("title")
  await expect(page.getByText("条，共 11 条")).toBeVisible()
  await expect(
    page.getByRole("row").filter({ hasText: `${keyword}-01` }),
  ).toBeVisible()
  await expect(
    page.getByRole("row").filter({ hasText: `${keyword}-11` }),
  ).toHaveCount(0)
  await page.getByRole("button", { name: "转到下一页" }).click()
  await expect(
    page.getByRole("row").filter({ hasText: `${keyword}-11` }),
  ).toBeVisible()
})

test("Add Item button is visible", async ({ page }) => {
  await page.goto("/items")
  await expect(page.getByRole("button", { name: "添加条目" })).toBeVisible()
})

test.describe("Items management", () => {
  test.use({ storageState: { cookies: [], origins: [] } })
  let email: string
  const password = randomPassword()

  test.beforeAll(async () => {
    email = randomEmail()
    await createUser({ email, password })
  })

  test.beforeEach(async ({ page }) => {
    await logInUser(page, email, password)
    await page.goto("/items")
  })

  test("Create a new item successfully", async ({ page }) => {
    const title = randomItemTitle()
    const description = randomItemDescription()

    await page.getByRole("button", { name: "添加条目" }).click()
    await page.getByRole("dialog").getByLabel("标题").fill(title)
    await page.getByRole("dialog").getByLabel("描述").fill(description)
    await page.getByRole("button", { name: "保存" }).click()

    await expect(page.getByText("条目已创建")).toBeVisible()
    await expect(page.getByText(title)).toBeVisible()
  })

  test("Create item with only required fields", async ({ page }) => {
    const title = randomItemTitle()

    await page.getByRole("button", { name: "添加条目" }).click()
    await page.getByRole("dialog").getByLabel("标题").fill(title)
    await page.getByRole("button", { name: "保存" }).click()

    await expect(page.getByText("条目已创建")).toBeVisible()
    await expect(page.getByText(title)).toBeVisible()
  })

  test("Cancel item creation", async ({ page }) => {
    await page.getByRole("button", { name: "添加条目" }).click()
    await page.getByRole("dialog").getByLabel("标题").fill("Test Item")
    await page.getByRole("button", { name: "取消" }).click()

    await expect(page.getByRole("dialog")).not.toBeVisible()
  })

  test("Title is required", async ({ page }) => {
    await page.getByRole("button", { name: "添加条目" }).click()
    await page.getByRole("dialog").getByLabel("标题").fill("")
    await page.getByRole("dialog").getByLabel("标题").blur()

    await expect(page.getByText("请输入标题")).toBeVisible()
  })

  test.describe("Edit and Delete", () => {
    let itemTitle: string

    test.beforeEach(async ({ page }) => {
      itemTitle = randomItemTitle()

      await page.getByRole("button", { name: "添加条目" }).click()
      await page.getByRole("dialog").getByLabel("标题").fill(itemTitle)
      await page.getByRole("button", { name: "保存" }).click()
      await expect(page.getByText("条目已创建")).toBeVisible()
      await expect(page.getByRole("dialog")).not.toBeVisible()
    })

    test("Edit an item successfully", async ({ page }) => {
      const itemRow = page.getByRole("row").filter({ hasText: itemTitle })
      await itemRow.getByRole("button").last().click()
      await page.getByRole("menuitem", { name: "编辑条目" }).click()

      const updatedTitle = randomItemTitle()
      await page.getByRole("dialog").getByLabel("标题").fill(updatedTitle)
      await page.getByRole("button", { name: "保存" }).click()

      await expect(page.getByText("条目已更新")).toBeVisible()
      await expect(page.getByText(updatedTitle)).toBeVisible()
    })

    test("Delete an item successfully", async ({ page }) => {
      const itemRow = page.getByRole("row").filter({ hasText: itemTitle })
      await itemRow.getByRole("button").last().click()
      await page.getByRole("menuitem", { name: "删除条目" }).click()

      await page.getByRole("button", { name: "删除" }).click()

      await expect(page.getByText("条目已删除")).toBeVisible()
      await expect(page.getByText(itemTitle)).not.toBeVisible()
    })
  })
})

test.describe("Items empty state", () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test("Shows empty state message when no items exist", async ({ page }) => {
    const email = randomEmail()
    const password = randomPassword()
    await createUser({ email, password })
    await logInUser(page, email, password)

    await page.goto("/items")

    await expect(page.getByText("暂无条目")).toBeVisible()
    await expect(page.getByText("添加条目以开始使用")).toBeVisible()
  })
})
