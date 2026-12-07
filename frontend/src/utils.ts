import { AxiosError } from "axios"

const apiErrorMessages = new Map([
  ["Could not validate credentials", "登录状态无效，请重新登录"],
  ["Incorrect email or password", "邮箱或密码错误"],
  ["Incorrect password", "当前密码错误"],
  ["Inactive user", "账户已停用"],
  ["Invalid token", "链接无效或已过期"],
  ["Item not found", "找不到该条目"],
  [
    "New password cannot be the same as the current one",
    "新密码不能与当前密码相同",
  ],
  ["Not enough permissions", "你没有执行此操作的权限"],
  [
    "Super users are not allowed to delete themselves",
    "超级管理员不能删除自己的账户",
  ],
  ["The user doesn't have enough privileges", "你没有执行此操作的权限"],
  ["The user with this email already exists in the system", "此邮箱已被使用"],
  ["The user with this id does not exist in the system", "找不到该用户"],
  ["The user with this username does not exist in the system", "找不到该用户"],
  ["User not found", "找不到该用户"],
  ["User with this email already exists", "此邮箱已被使用"],
])

function extractErrorMessage(err: Error): string {
  if (err instanceof AxiosError) {
    const detail: unknown = err.response?.data?.detail
    if (typeof detail === "string") {
      const message = apiErrorMessages.get(detail.trim().replace(/\.$/, ""))
      if (message) return message
    }
    if (Array.isArray(detail) && detail.length > 0) {
      return "请检查提交的信息"
    }
    if (err.code === AxiosError.ERR_NETWORK) {
      return "无法连接服务器，请重试"
    }
  }
  return "操作失败，请重试"
}

export const handleError = function (this: (msg: string) => void, err: Error) {
  const errorMessage = extractErrorMessage(err)
  this(errorMessage)
}

export const getInitials = (name: string): string => {
  return name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
}
