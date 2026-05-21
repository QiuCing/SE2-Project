export interface PageResult<T> {
  page: number
  pageSize: number
  total: number
  list: T[]
}
