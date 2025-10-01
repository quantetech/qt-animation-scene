import axios from 'axios'
import storage from '../utils/storage'
import { TOKEN } from '../const'

const config = {
  // 默认地址请求地址，可在 .env.** 文件中修改
  baseURL: import.meta.env.VITE_API_URL,
  // 设置超时时间
  timeout: 30000,
  // 跨域时候允许携带凭证
  withCredentials: true,
  crossDomain: true,
}

class RequestHttp {
  service
  // 刷新锁
  isRefreshing = false
  // 被阻塞的请求队列
  refreshSubscribers = []

  constructor(config) {
    // instantiation
    this.service = axios.create(config)

    /**
     * @description 请求拦截器
     * 客户端发送请求 -> [请求拦截器] -> 服务器
     */
    this.service.interceptors.request.use(
      (config) => {
        if (config.url && !config.url.endsWith('/get-largescreen-token') && !(config.headers && config.headers.Authorization)) {
          if (config.headers && typeof config.headers.set === 'function') {
            const token = storage.getItem(TOKEN)
            config.headers.set('Authorization', 'Bearer ' + token)
          }
        }
        console.log('interceptors.request......', config)
        return config
      },
      (error) => {
        return Promise.reject(error)
      }
    )

    /**
     * @description 响应拦截器
     *  服务器换返回信息 -> [拦截统一处理] -> 客户端JS获取到信息
     */
    this.service.interceptors.response.use(
      async (response) => {
        const { data } = response
        
        // 成功请求（在页面上除非特殊情况，否则不用处理失败逻辑）
        return data
      },
      async (error) => {
        return Promise.reject(error)
      }
    )
  }

  /**
   * @description 常用请求方法封装
   */
  get(url, params = {}, _object = {}) {
    return this.service.get(url, { params, ..._object })
  }

  post(url, params = {}, _object = {}) {
    return this.service.post(url, params, _object)
  }

}

export default new RequestHttp(config)
