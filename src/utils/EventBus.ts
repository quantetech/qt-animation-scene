type EventBusType = {
  name: string,
  cb: (data?: any) => void,
  tag?: string,
}
/**
 * 事件总线
 */
class EventBus {
  private list: EventBusType[] = []
  /**
   * 订阅事件
   * @param name 事件名
   * @param cb 事件回调
   */
  on(name: string, cb: (data?: any) => void) {
    this._add(name, cb)
  }
  /**
   * 发布
   * @param name 事件名
   * @param data 数据
   */
  emit(name: string, data?: any) {
    this.list.forEach((d: EventBusType) => {
      if (d.name === name && d.tag !== 'del') {
        d.cb(data)
        if (d.tag === 'once') {
          d.tag = 'del'
        }
      }
    })
    this.list = this.list.filter((d: EventBusType) => d.tag !== 'del')
  }
  /**
   * 移除订阅
   * @param name 事件名
   * @param cb 事件回调， 不传此值时会移除所有【name】的事件（不建议移除所有）
   */
  off(name: string, cb?: () => void) {
    this.list = this.list.filter((d: EventBusType) => {
      if (!cb && d.name === name) {
        return false
      }
      if (d.name === name && d.cb === cb) {
        return false
      }
      return true
    })
  }
  /**
   * 一次订阅
   * 触发emit后会移除订阅
   * @param name 事件名
   * @param cb 事件回调
   */
  once(name: string, cb: () => void) {
    this._add(name, cb, { tag: 'once' })
  }
  /**
   * 订阅，重复订阅的会覆盖
   * @param name 事件名
   * @param cb 事件回调
   * @param args 其他参数
   */
  private _add(name: string, cb: (data?: any) => void, ...args: any) {
    const idx = this.list.findIndex(d => d.name === name && d.cb === cb)
    if (idx >= 0) {
      this.list[idx] = { name, cb, ...args }
    } else {
      this.list.push({ name, cb, ...args })
    }
  }
}

export default new EventBus()
