import http from '../index'

export const getAuthTokenApi = () => {
  return http.post(`/human-auth/get-largescreen-token`, {}, { loading: false })
}
